import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { openSession, SESSION_COOKIE, sessionIdOf, type CurrentSession } from '../session/current.ts';
import { forgetSessionStore, getSealer, getSessionStore } from '../session/sessions.ts';
import {
  DISCOVERY_ADDRESS,
  discoveryHandler,
  END_SESSION_ENDPOINT,
  fakeCookies,
  fakeEvent,
  ORIGIN,
  REVOCATION_ENDPOINT,
  thrownBy,
} from '../testing.ts';
import { forgetRealm, getRealm } from './realm.ts';
import { returnAfterSignOut, signOut } from './sign-out.ts';

const server = setupServer();
/** What happened, in order: the revocation at Keycloak, then the end of the session in the app. */
let steps: string[];

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  steps = [];
  server.use(discoveryHandler());
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  server.resetHandlers();
  forgetRealm();
  forgetSessionStore();
  vi.restoreAllMocks();
});
afterAll(() => server.close());

const revoking = (answer: () => Response = () => new HttpResponse(null, { status: 200 })) =>
  http.post(REVOCATION_ENDPOINT, async ({ request }) => {
    const body = new URLSearchParams(await request.text());
    const stillOpen = getSessionStore().read(signedInId) !== undefined;
    steps.push(`revoke ${body.get('token')} (${body.get('token_type_hint')}), session ${stillOpen ? 'open' : 'ended'}`);
    return answer();
  });

let signedInId = '';
const signedIn = () => {
  const jar = fakeCookies();
  const session: CurrentSession = openSession(
    jar.cookies,
    { id: 'user-1', username: 'linnaeus', roles: ['USER'] },
    {
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      idToken: 'id-token-1',
      accessExpiresAt: Temporal.Now.instant().add({ seconds: 300 }),
    },
  );
  signedInId = sessionIdOf(session) as string;
  return { id: signedInId, session };
};

const choose = async (id: string | undefined, returnTo: string | null = '/fr/quizzes') => {
  const jar = fakeCookies(id === undefined ? {} : { [SESSION_COOKIE]: id });
  const event = fakeEvent('/auth/sign-out', { jar, form: returnTo === null ? {} : { returnTo } });
  event.locals.session = { userId: 'user-1', username: 'linnaeus', roles: ['USER'] };
  const { status, location } = await thrownBy(() => signOut(event));
  return { status, location: new URL(location ?? '', ORIGIN), jar, event };
};

describe('POST /auth/sign-out', () => {
  it('revokes the refresh token, then ends the session, then sends the browser to Keycloak', async () => {
    server.use(revoking());
    const { id } = signedIn();

    const { status, location, jar, event } = await choose(id);

    expect(steps).toEqual(['revoke refresh-1 (refresh_token), session open']);
    expect(getSessionStore().read(id)).toBeUndefined();
    expect(jar.deleted).toContainEqual({ name: SESSION_COOKIE, options: { path: '/' } });
    expect(event.locals.session).toBeNull();
    expect(status).toBe(303);
    expect(`${location.origin}${location.pathname}`).toBe(END_SESSION_ENDPOINT);
    expect(Object.fromEntries(location.searchParams)).toEqual({
      client_id: 'plantaludum-web',
      id_token_hint: 'id-token-1',
      post_logout_redirect_uri: `${ORIGIN}/auth/signed-out`,
    });
  });

  it('keeps the page to return to in a sealed cookie sent to /auth only, for 5 minutes', async () => {
    server.use(revoking());
    const { id } = signedIn();

    const { jar } = await choose(id, '/fr/quizzes?page=2');

    const cookie = jar.set.find(({ name }) => name === 'plantaludum_return');
    expect(cookie?.options).toEqual({ path: '/auth', httpOnly: true, sameSite: 'lax', maxAge: 300 });
    expect(getSealer().open('return-cookie', cookie?.value ?? '')).toBe('/fr/quizzes?page=2');
  });

  it.each([
    ['is in error', () => HttpResponse.json({ error: 'server_error' }, { status: 503 })],
    ['does not answer', () => HttpResponse.error()],
    ['refuses the client', () => HttpResponse.json({ error: 'invalid_client' }, { status: 401 })],
  ])('ends the session in the app when the revocation %s, and shows the page', async (_, answer) => {
    server.use(revoking(answer));
    const { id } = signedIn();

    const { status, location, jar, event } = await choose(id);

    expect(steps).toHaveLength(1);
    expect(getSessionStore().read(id)).toBeUndefined();
    expect(jar.deleted).toContainEqual({ name: SESSION_COOKIE, options: { path: '/' } });
    expect(event.locals.session).toBeNull();
    expect({ status, location: location.href }).toEqual({ status: 303, location: `${ORIGIN}/fr/quizzes` });
    expect(jar.set).toEqual([]);
  });

  it('goes straight to the page when the realm is unknown', async () => {
    server.use(http.get(DISCOVERY_ADDRESS, () => HttpResponse.error()));
    const { id } = signedIn();

    const { status, location, jar } = await choose(id);

    expect(getSessionStore().read(id)).toBeUndefined();
    expect(jar.deleted).toContainEqual({ name: SESSION_COOKIE, options: { path: '/' } });
    expect({ status, location: location.href }).toEqual({ status: 303, location: `${ORIGIN}/fr/quizzes` });
  });

  it('shows the page to a guest, without a request to Keycloak', async () => {
    await getRealm();

    const { status, location, jar } = await choose(undefined);

    expect({ status, location: location.href }).toEqual({ status: 303, location: `${ORIGIN}/fr/quizzes` });
    expect(steps).toEqual([]);
    expect(jar.set).toEqual([]);
  });

  it('removes a cookie that names no session', async () => {
    const { location, jar } = await choose('a-session-that-does-not-exist');

    expect(jar.deleted).toContainEqual({ name: SESSION_COOKIE, options: { path: '/' } });
    expect(location.href).toBe(`${ORIGIN}/fr/quizzes`);
  });

  it.each([
    ['a missing page', null],
    ['a page of another site', 'https://evil.example/fr'],
    ['an address a browser reads as another site', '//evil.example'],
  ])('returns to the home page for %s', async (_, returnTo) => {
    server.use(revoking());
    const { id } = signedIn();

    const { jar } = await choose(id, returnTo);

    const cookie = jar.set.find(({ name }) => name === 'plantaludum_return');
    expect(getSealer().open('return-cookie', cookie?.value ?? '')).toBe('/');
  });

  it('leaves the session of another browser open', async () => {
    server.use(revoking());
    const other = signedIn();
    const { id } = signedIn();

    await choose(id);

    expect(getSessionStore().read(other.id)).toBeDefined();
  });
});

describe('GET /auth/signed-out', () => {
  const comeBack = async (sent: Record<string, string>) => {
    const jar = fakeCookies(sent);
    const answer = await thrownBy(() => returnAfterSignOut(fakeEvent('/auth/signed-out', { jar })));
    return { ...answer, jar };
  };

  it('shows the page the user left, and forgets it', async () => {
    const { status, location, jar } = await comeBack({
      plantaludum_return: getSealer().seal('return-cookie', '/fr/quizzes?page=2'),
    });

    expect({ status, location }).toEqual({ status: 303, location: '/fr/quizzes?page=2' });
    expect(jar.deleted).toEqual([{ name: 'plantaludum_return', options: { path: '/auth' } }]);
  });

  it('shows the home page without the cookie', async () => {
    expect(await comeBack({})).toMatchObject({ status: 303, location: '/' });
  });

  it('shows the home page for a cookie this server did not seal', async () => {
    const forged = Buffer.from('https://evil.example').toString('base64url');

    expect(await comeBack({ plantaludum_return: forged })).toMatchObject({ status: 303, location: '/' });
  });

  it('shows the home page for a sealed cookie of the sign-in', async () => {
    const attempt = getSealer().seal('attempt-cookie', '/fr/quizzes');

    expect(await comeBack({ plantaludum_return: attempt })).toMatchObject({ status: 303, location: '/' });
  });
});
