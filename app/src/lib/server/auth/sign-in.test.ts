import { getGetUserInfoMockHandler } from '@plantaludum/api-sdk/mocks';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { SESSION_COOKIE } from '../session/current.ts';
import { forgetSessionStore, getSealer, getSessionStore } from '../session/sessions.ts';
import {
  AUTHORIZATION_ENDPOINT,
  DISCOVERY_ADDRESS,
  discoveryDocument,
  discoveryHandler,
  fakeCookies,
  fakeEvent,
  idToken,
  ISSUER,
  ORIGIN,
  REVOCATION_ENDPOINT,
  thrownBy,
  TOKEN_ENDPOINT,
  tokenAnswer,
} from '../testing.ts';
import { forgetRealm } from './realm.ts';
import { completeSignIn, startSignIn } from './sign-in.ts';

const server = setupServer();
const apiUser = {
  id: 'user-1',
  email: 'linnaeus@plantaludum.test',
  emailVerified: true,
  username: 'linnaeus',
  givenName: 'Carl',
  familyName: 'Linnaeus',
  roles: ['USER' as const],
};

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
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

const start = async (path: string, create = false) => {
  const jar = fakeCookies();
  const { status, location } = await thrownBy(() => startSignIn(fakeEvent(path, { jar }), { create }));
  const attempt = jar.set.find(({ name }) => name === 'plantaludum_attempt');
  const opened = attempt?.value === undefined ? undefined : getSealer().open('attempt-cookie', attempt.value);
  return {
    status,
    location: new URL(location ?? '', ORIGIN),
    jar,
    cookie: attempt,
    attempt: opened === undefined ? undefined : (JSON.parse(opened) as Record<string, string>),
  };
};

describe('GET /auth/sign-in', () => {
  it('redirects to the authorization endpoint with the code flow, PKCE, a state and a nonce', async () => {
    const { status, location, attempt } = await start('/auth/sign-in?returnTo=%2Fen%2Fquizzes');

    expect(status).toBe(303);
    expect(`${location.origin}${location.pathname}`).toBe(AUTHORIZATION_ENDPOINT);
    const parameters = Object.fromEntries(location.searchParams);
    expect(parameters).toMatchObject({
      client_id: 'plantaludum-web',
      response_type: 'code',
      redirect_uri: `${ORIGIN}/auth/callback`,
      scope: 'openid profile email offline_access',
      code_challenge_method: 'S256',
      ui_locales: 'en',
    });
    expect(parameters.state).toBe(attempt?.state);
    expect(parameters.nonce).toBe(attempt?.nonce);
    expect(parameters.code_challenge).toMatch(/^[\w-]{43}$/);
    expect(parameters).not.toHaveProperty('prompt');
    expect(location.href).not.toContain(attempt?.verifier);
    expect(location.href).not.toContain('secret-of-the-unit-tests');
  });

  it('asks for the pages of Keycloak in the language of the page the visitor leaves', async () => {
    expect(
      (await start('/auth/sign-in?returnTo=%2Ffr%2Fquizzes%3Fpage%3D2')).location.searchParams.get('ui_locales'),
    ).toBe('fr');
    expect((await start('/auth/sign-in?returnTo=%2Ffr')).location.searchParams.get('ui_locales')).toBe('fr');
    expect((await start('/auth/sign-in?returnTo=%2Fen')).location.searchParams.get('ui_locales')).toBe('en');
  });

  it('names no language for a page without one', async () => {
    expect((await start('/auth/sign-in')).location.searchParams.has('ui_locales')).toBe(false);
    expect((await start('/auth/sign-in?returnTo=%2Ffrance')).location.searchParams.has('ui_locales')).toBe(false);
  });

  it('keeps the attempt in a sealed cookie the browser sends to /auth only, for 10 minutes', async () => {
    const { cookie, attempt } = await start('/auth/sign-in?returnTo=%2Ffr%2Fquizzes');

    expect(cookie?.options).toEqual({ path: '/auth', httpOnly: true, sameSite: 'lax', maxAge: 600 });
    expect(attempt).toEqual({
      state: expect.any(String),
      nonce: expect.any(String),
      verifier: expect.any(String),
      returnTo: '/fr/quizzes',
    });
    expect(cookie?.value).not.toContain(attempt?.verifier);
    expect(cookie?.value).not.toContain(attempt?.state);
  });

  it('makes a new state, nonce and verifier for each attempt', async () => {
    const first = await start('/auth/sign-in');
    const second = await start('/auth/sign-in');

    expect(second.attempt?.state).not.toBe(first.attempt?.state);
    expect(second.attempt?.nonce).not.toBe(first.attempt?.nonce);
    expect(second.attempt?.verifier).not.toBe(first.attempt?.verifier);
  });

  it('returns to the home page when the return address is on another site', async () => {
    const { attempt } = await start('/auth/sign-in?returnTo=https%3A%2F%2Fevil.example%2Ffr');

    expect(attempt?.returnTo).toBe('/');
  });

  it('goes back to the page as a guest when Keycloak cannot be reached', async () => {
    server.use(http.get(DISCOVERY_ADDRESS, () => HttpResponse.error()));

    const { status, location, cookie } = await start('/auth/sign-in?returnTo=%2Ffr%2Fquizzes');

    expect(status).toBe(303);
    expect(location.href).toBe(`${ORIGIN}/fr/quizzes`);
    expect(cookie).toBeUndefined();
  });
});

describe('GET /auth/sign-up', () => {
  const expected = {
    response_type: 'code',
    redirect_uri: `${ORIGIN}/auth/callback`,
    scope: 'openid profile email offline_access',
    code_challenge_method: 'S256',
    ui_locales: 'fr',
  };

  it('sends the browser to the registration endpoint of a Keycloak without `prompt=create`', async () => {
    const { location, attempt, cookie } = await start('/auth/sign-up?returnTo=%2Ffr', true);

    expect(`${location.origin}${location.pathname}`).toBe(`${ISSUER}/protocol/openid-connect/registrations`);
    const parameters = Object.fromEntries(location.searchParams);
    expect(parameters).toMatchObject({ ...expected, state: attempt?.state, nonce: attempt?.nonce });
    expect(parameters).not.toHaveProperty('prompt');
    expect(cookie?.options).toEqual({ path: '/auth', httpOnly: true, sameSite: 'lax', maxAge: 600 });
  });

  it('asks a Keycloak that knows `prompt=create` for its registration page', async () => {
    server.use(
      http.get(DISCOVERY_ADDRESS, () =>
        HttpResponse.json({ ...discoveryDocument(), prompt_values_supported: ['none', 'login', 'consent', 'create'] }),
      ),
    );

    const { location, attempt } = await start('/auth/sign-up?returnTo=%2Ffr', true);

    expect(`${location.origin}${location.pathname}`).toBe(AUTHORIZATION_ENDPOINT);
    expect(Object.fromEntries(location.searchParams)).toMatchObject({
      ...expected,
      prompt: 'create',
      state: attempt?.state,
    });
  });

  it('leaves the sign-in on the authorization endpoint, without a prompt', async () => {
    server.use(
      http.get(DISCOVERY_ADDRESS, () =>
        HttpResponse.json({ ...discoveryDocument(), prompt_values_supported: ['none', 'login', 'consent', 'create'] }),
      ),
    );

    const { location } = await start('/auth/sign-in?returnTo=%2Ffr');

    expect(`${location.origin}${location.pathname}`).toBe(AUTHORIZATION_ENDPOINT);
    expect(location.searchParams.has('prompt')).toBe(false);
  });
});

describe('GET /auth/callback', () => {
  /** A browser that started a sign-in, and what Keycloak and the API answer to its return. */
  const signingIn = async (returnTo = '/fr/quizzes', sent: Record<string, string> = {}) => {
    const started = await start(`/auth/sign-in?returnTo=${encodeURIComponent(returnTo)}`);
    const attempt = started.attempt as Record<string, string>;
    const tokenRequests: URLSearchParams[] = [];
    const userRequests: (string | null)[] = [];
    server.use(
      http.post(TOKEN_ENDPOINT, async ({ request }) => {
        tokenRequests.push(new URLSearchParams(await request.text()));
        return HttpResponse.json(tokenAnswer({ id_token: idToken({ nonce: attempt.nonce }) }));
      }),
      getGetUserInfoMockHandler(({ request }) => {
        userRequests.push(request.headers.get('authorization'));
        return apiUser;
      }),
    );
    const jar = fakeCookies({ ...sent, plantaludum_attempt: started.cookie?.value ?? '' });
    return { attempt, jar, tokenRequests, userRequests };
  };

  const comeBack = (jar: ReturnType<typeof fakeCookies>, query: string) => {
    const event = fakeEvent(`/auth/callback?${query}`, { jar });
    return thrownBy(() => completeSignIn(event)).then((answer) => ({ ...answer, event }));
  };

  const sessionCookie = (jar: ReturnType<typeof fakeCookies>) => jar.set.find(({ name }) => name === SESSION_COOKIE);

  it('opens the session and returns to the page', async () => {
    const { attempt, jar, tokenRequests, userRequests } = await signingIn();

    const { status, location, event } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect(status).toBe(303);
    expect(location).toBe('/fr/quizzes');
    expect(Object.fromEntries(tokenRequests[0] ?? [])).toEqual({
      grant_type: 'authorization_code',
      code: 'the-code',
      redirect_uri: `${ORIGIN}/auth/callback`,
      code_verifier: attempt.verifier,
      client_id: 'plantaludum-web',
      client_secret: 'secret-of-the-unit-tests',
    });
    expect(userRequests).toEqual(['Bearer access-1']);

    const cookie = sessionCookie(jar);
    expect(cookie?.options).toEqual({ path: '/', httpOnly: true, sameSite: 'lax', maxAge: 30 * 24 * 60 * 60 });
    expect(Buffer.from(cookie?.value ?? '', 'base64url')).toHaveLength(32);
    const stored = getSessionStore().read(cookie?.value ?? '');
    expect(stored?.user).toEqual({ id: 'user-1', username: 'linnaeus', roles: ['USER'] });
    expect(stored?.tokens).toMatchObject({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    expect(event.locals.session).toEqual({ userId: 'user-1', username: 'linnaeus', roles: ['USER'] });
  });

  it('forgets the attempt, so that the same answer opens nothing a second time', async () => {
    const { attempt, jar } = await signingIn();

    await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect(jar.deleted).toContainEqual({ name: 'plantaludum_attempt', options: { path: '/auth' } });
    expect(jar.jar.has('plantaludum_attempt')).toBe(false);
  });

  it('puts no token in the cookie, nor in the address it returns to', async () => {
    const { attempt, jar } = await signingIn();

    const { location } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    const sent = JSON.stringify([jar.set, location]);
    for (const token of ['access-1', 'refresh-1', 'eyJ']) expect(sent).not.toContain(token);
  });

  it('opens no session for an answer without an attempt cookie, and shows the home page', async () => {
    const { attempt, tokenRequests } = await signingIn();
    const jar = fakeCookies();

    const { status, location } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect({ status, location }).toEqual({ status: 303, location: '/' });
    expect(tokenRequests).toEqual([]);
    expect(sessionCookie(jar)).toBeUndefined();
  });

  it('opens no session for an attempt cookie that this server did not seal', async () => {
    const { attempt, tokenRequests } = await signingIn();
    const jar = fakeCookies({ plantaludum_attempt: Buffer.from(JSON.stringify(attempt)).toString('base64url') });

    const { location } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect(location).toBe('/');
    expect(tokenRequests).toEqual([]);
    expect(sessionCookie(jar)).toBeUndefined();
  });

  it('opens no session for an answer whose state is not the state of the attempt', async () => {
    const { jar, tokenRequests } = await signingIn();

    const { status, location } = await comeBack(jar, 'code=the-code&state=another-state');

    expect({ status, location }).toEqual({ status: 303, location: '/fr/quizzes' });
    expect(tokenRequests).toEqual([]);
    expect(sessionCookie(jar)).toBeUndefined();
  });

  it('opens no session for an ID token made for another attempt', async () => {
    const { attempt, jar } = await signingIn();
    server.use(
      http.post(TOKEN_ENDPOINT, () =>
        HttpResponse.json(tokenAnswer({ id_token: idToken({ nonce: 'another-nonce' }) })),
      ),
    );

    const { location } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect(location).toBe('/fr/quizzes');
    expect(sessionCookie(jar)).toBeUndefined();
  });

  it('returns to the page as a guest when Keycloak answers with an error, without logging it', async () => {
    const { attempt, jar, tokenRequests } = await signingIn();

    const { status, location } = await comeBack(jar, `error=access_denied&state=${attempt.state}`);

    expect({ status, location }).toEqual({ status: 303, location: '/fr/quizzes' });
    expect(tokenRequests).toEqual([]);
    expect(sessionCookie(jar)).toBeUndefined();
    expect(console.error).not.toHaveBeenCalled();
  });

  it('returns to the page as a guest when Keycloak refuses the code', async () => {
    const { attempt, jar } = await signingIn();
    server.use(http.post(TOKEN_ENDPOINT, () => HttpResponse.json({ error: 'invalid_grant' }, { status: 400 })));

    const { location } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect(location).toBe('/fr/quizzes');
    expect(sessionCookie(jar)).toBeUndefined();
  });

  it.each([
    ['refuses the token', () => HttpResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 })],
    ['is in error', () => HttpResponse.json({}, { status: 503 })],
    ['does not answer', () => HttpResponse.error()],
  ])('opens no session when the API %s', async (_, answer) => {
    const { attempt, jar } = await signingIn();
    server.use(http.get('*/api/user/info', answer));

    const { status, location, event } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect({ status, location }).toEqual({ status: 303, location: '/fr/quizzes' });
    expect(sessionCookie(jar)).toBeUndefined();
    expect(event.locals.session).toBeNull();
  });

  it('ends the session already open in the browser before it opens the new one', async () => {
    const store = getSessionStore();
    const expiry = Temporal.Now.instant().add({ seconds: 300 });
    store.create(
      'session-of-a',
      {
        user: { id: 'user-a', username: 'account-a', roles: ['USER'] },
        tokens: { accessToken: 'access-a', refreshToken: 'refresh-a', idToken: 'id-a', accessExpiresAt: expiry },
      },
      Temporal.Now.instant(),
    );
    const { attempt, jar, userRequests } = await signingIn('/fr', { [SESSION_COOKIE]: 'session-of-a' });
    const revoked: URLSearchParams[] = [];
    server.use(
      http.post(REVOCATION_ENDPOINT, async ({ request }) => {
        revoked.push(new URLSearchParams(await request.text()));
        return new HttpResponse(null, { status: 200 });
      }),
    );

    const { event } = await comeBack(jar, `code=the-code&state=${attempt.state}`);

    expect(revoked.map((body) => body.get('token'))).toEqual(['refresh-a']);
    expect(store.read('session-of-a')).toBeUndefined();
    const cookie = sessionCookie(jar);
    expect(cookie?.value).not.toBe('session-of-a');
    expect(jar.jar.get(SESSION_COOKIE)).toBe(cookie?.value);
    expect(store.read(cookie?.value ?? '')?.user.username).toBe('linnaeus');
    expect(event.locals.session?.username).toBe('linnaeus');
    expect(userRequests).toEqual(['Bearer access-1']);
  });

  it('keeps the session already open when the new sign-in fails', async () => {
    const store = getSessionStore();
    store.create(
      'session-of-a',
      {
        user: { id: 'user-a', username: 'account-a', roles: ['USER'] },
        tokens: {
          accessToken: 'access-a',
          refreshToken: 'refresh-a',
          idToken: 'id-a',
          accessExpiresAt: Temporal.Now.instant().add({ seconds: 300 }),
        },
      },
      Temporal.Now.instant(),
    );
    const { attempt, jar } = await signingIn('/fr', { [SESSION_COOKIE]: 'session-of-a' });

    await comeBack(jar, `error=access_denied&state=${attempt.state}`);

    expect(store.read('session-of-a')?.user.username).toBe('account-a');
    expect(jar.jar.get(SESSION_COOKIE)).toBe('session-of-a');
  });
});
