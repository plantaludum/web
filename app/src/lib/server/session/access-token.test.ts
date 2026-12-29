import { getGetUserInfoMockHandler } from '@plantaludum/api-sdk/mocks';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetRealm } from '../auth/realm.ts';
import { clock } from '../clock.ts';
import {
  DISCOVERY_ADDRESS,
  discoveryHandler,
  fakeCookies,
  fakeEvent,
  inProgress,
  TOKEN_ENDPOINT,
  tokenAnswer,
} from '../testing.ts';
import { forgetRenewals, getAccessToken } from './access-token.ts';
import { loadCurrentSession, openSession, SESSION_COOKIE, sessionIdOf, type CurrentSession } from './current.ts';
import { forgetSessionStore, getSessionStore } from './sessions.ts';

vi.mock('$app/server', async () => ({ getRequestEvent: (await import('../testing.ts')).getFakeRequestEvent }));

const server = setupServer();
const start = Temporal.Instant.from('2026-03-01T10:00:00Z');
let now = start;
const after = (seconds: number): void => {
  now = start.add({ seconds });
};

const apiUser = (username: string, roles: ('USER' | 'ADMIN' | 'MODERATOR')[] = ['USER']) => ({
  id: 'user-1',
  email: 'linnaeus@plantaludum.test',
  emailVerified: true,
  username,
  givenName: 'Carl',
  familyName: 'Linnaeus',
  roles,
});

let renewals: URLSearchParams[];
/** Keycloak answers each renewal with the tokens `access-2`, `access-3`, and so on. */
const renewing = (overrides: Record<string, string | null> = {}) =>
  http.post(TOKEN_ENDPOINT, async ({ request }) => {
    renewals.push(new URLSearchParams(await request.text()));
    const number = renewals.length + 1;
    return HttpResponse.json(
      tokenAnswer({ access_token: `access-${number}`, refresh_token: `refresh-${number}`, ...overrides }),
    );
  });

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  now = start;
  renewals = [];
  vi.spyOn(clock, 'now').mockImplementation(() => now);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(discoveryHandler(), getGetUserInfoMockHandler(apiUser('linnaeus')));
});
afterEach(() => {
  server.resetHandlers();
  forgetRealm();
  forgetRenewals();
  forgetSessionStore();
  inProgress.event = undefined;
  vi.restoreAllMocks();
});
afterAll(() => server.close());

/** A session whose access token lives 300 seconds from `start`. */
const signedIn = (): { session: CurrentSession; id: string } => {
  const session = openSession(
    fakeCookies().cookies,
    { id: 'user-1', username: 'linnaeus', roles: ['USER'] },
    {
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      idToken: 'id-1',
      accessExpiresAt: start.add({ seconds: 300 }),
    },
  );
  return { session, id: sessionIdOf(session) as string };
};

describe('token that has not expired', () => {
  it('is returned as it is, without a request, until 30 seconds before it expires', async () => {
    const { session } = signedIn();

    expect(await getAccessToken(session)).toBe('access-1');
    after(269);
    expect(await getAccessToken(session)).toBe('access-1');

    expect(renewals).toEqual([]);
  });

  it('is renewed when the API refused it', async () => {
    server.use(renewing());
    const { session } = signedIn();

    expect(await getAccessToken(session, { fresh: true })).toBe('access-2');
  });
});

describe('renewal', () => {
  it('happens 30 seconds before the token expires, with the refresh token and the secret of the client', async () => {
    server.use(renewing());
    const { session } = signedIn();
    after(270);

    expect(await getAccessToken(session)).toBe('access-2');

    expect(renewals.map((body) => Object.fromEntries(body))).toEqual([
      {
        grant_type: 'refresh_token',
        refresh_token: 'refresh-1',
        client_id: 'plantaludum-web',
        client_secret: 'secret-of-the-unit-tests',
      },
    ]);
  });

  it('happens for a token that has expired', async () => {
    server.use(renewing());
    const { session } = signedIn();
    after(3600);

    expect(await getAccessToken(session)).toBe('access-2');
  });

  it('replaces the tokens of the session, which then serve until they expire', async () => {
    server.use(renewing());
    const { session, id } = signedIn();
    after(300);

    await getAccessToken(session);

    const stored = getSessionStore().read(id);
    expect(stored?.tokens).toMatchObject({ accessToken: 'access-2', refreshToken: 'refresh-2' });
    expect(stored?.tokens.accessExpiresAt.equals(start.add({ seconds: 600 }))).toBe(true);
    after(569);
    expect(await getAccessToken(session)).toBe('access-2');
    after(570);
    expect(await getAccessToken(session)).toBe('access-3');
    expect(renewals.map((body) => body.get('refresh_token'))).toEqual(['refresh-1', 'refresh-2']);
  });

  it('keeps the refresh token and the ID token when Keycloak returns none', async () => {
    server.use(
      http.post(TOKEN_ENDPOINT, () =>
        HttpResponse.json({ access_token: 'access-2', token_type: 'Bearer', expires_in: 300 }),
      ),
    );
    const { session, id } = signedIn();
    after(300);

    expect(await getAccessToken(session)).toBe('access-2');

    expect(getSessionStore().read(id)?.tokens).toMatchObject({ refreshToken: 'refresh-1', idToken: 'id-1' });
  });

  it('is made once for several simultaneous requests, and each one gets the new token', async () => {
    let release = (): void => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    server.use(
      http.post(TOKEN_ENDPOINT, async ({ request }) => {
        renewals.push(new URLSearchParams(await request.text()));
        await held;
        return HttpResponse.json(tokenAnswer({ access_token: 'access-2', refresh_token: 'refresh-2' }));
      }),
    );
    const { session } = signedIn();
    after(300);

    const requests = [getAccessToken(session), getAccessToken(session), getAccessToken(session, { fresh: true })];
    await vi.waitFor(() => expect(renewals).toHaveLength(1));
    release();

    expect(await Promise.all(requests)).toEqual(['access-2', 'access-2', 'access-2']);
    expect(renewals).toHaveLength(1);
  });

  it('is made once for two requests of one browser, which each read the session from the cookie', async () => {
    server.use(renewing());
    const { id } = signedIn();
    after(300);
    const first = loadCurrentSession(fakeCookies({ [SESSION_COOKIE]: id }).cookies) as CurrentSession;
    const second = loadCurrentSession(fakeCookies({ [SESSION_COOKIE]: id }).cookies) as CurrentSession;

    expect(await Promise.all([getAccessToken(first), getAccessToken(second)])).toEqual(['access-2', 'access-2']);
    expect(renewals).toHaveLength(1);
  });

  it('is made separately for two sessions', async () => {
    server.use(renewing());
    const a = signedIn();
    const b = signedIn();
    after(300);

    const tokens = await Promise.all([getAccessToken(a.session), getAccessToken(b.session)]);

    expect(tokens.toSorted()).toEqual(['access-2', 'access-3']);
    expect(renewals).toHaveLength(2);
  });
});

describe('user read again after a renewal', () => {
  it('replaces the user of the session, in the file and for the request in progress', async () => {
    const asked: (string | null)[] = [];
    server.use(
      renewing(),
      getGetUserInfoMockHandler(({ request }) => {
        asked.push(request.headers.get('authorization'));
        return apiUser('carl', ['USER', 'MODERATOR']);
      }),
    );
    const { session, id } = signedIn();
    after(300);

    await getAccessToken(session);

    expect(asked).toEqual(['Bearer access-2']);
    expect(getSessionStore().read(id)?.user).toEqual({ id: 'user-1', username: 'carl', roles: ['USER', 'MODERATOR'] });
    expect(session).toEqual({ userId: 'user-1', username: 'carl', roles: ['USER', 'MODERATOR'] });
  });

  it('keeps the previous user, and gives the new token, when the API fails', async () => {
    server.use(
      renewing(),
      http.get('*/api/user/info', () => HttpResponse.json({}, { status: 503 })),
    );
    const { session, id } = signedIn();
    after(300);

    expect(await getAccessToken(session)).toBe('access-2');

    expect(getSessionStore().read(id)?.user).toEqual({ id: 'user-1', username: 'linnaeus', roles: ['USER'] });
    expect(session.username).toBe('linnaeus');
  });
});

describe('refusal of the session', () => {
  it.each([
    [
      'invalid_grant',
      () => HttpResponse.json({ error: 'invalid_grant', error_description: 'Session not active' }, { status: 400 }),
    ],
    ['another error with the status 400', () => HttpResponse.json({ error: 'invalid_request' }, { status: 400 })],
    ['the status 401', () => HttpResponse.json({ error: 'invalid_client' }, { status: 401 })],
    ['the status 401 without an OAuth error', () => new HttpResponse('Unauthorized', { status: 401 })],
  ])('deletes the session and its cookie for %s: the request goes on as a guest', async (_, answer) => {
    server.use(http.post(TOKEN_ENDPOINT, answer));
    const { session, id } = signedIn();
    const jar = fakeCookies({ [SESSION_COOKIE]: id });
    inProgress.event = fakeEvent('/fr', { jar });
    inProgress.event.locals.session = session;
    after(300);

    expect(await getAccessToken(session)).toBeUndefined();

    expect(getSessionStore().read(id)).toBeUndefined();
    expect(inProgress.event.locals.session).toBeNull();
    expect(jar.deleted).toEqual([{ name: SESSION_COOKIE, options: { path: '/' } }]);
  });

  it('makes every simultaneous request a guest request', async () => {
    server.use(http.post(TOKEN_ENDPOINT, () => HttpResponse.json({ error: 'invalid_grant' }, { status: 400 })));
    const { session } = signedIn();
    after(300);

    expect(await Promise.all([getAccessToken(session), getAccessToken(session)])).toEqual([undefined, undefined]);
  });

  it('gives no token afterwards, without asking Keycloak again', async () => {
    let asked = 0;
    server.use(
      http.post(TOKEN_ENDPOINT, () => {
        asked += 1;
        return HttpResponse.json({ error: 'invalid_grant' }, { status: 400 });
      }),
    );
    const { session } = signedIn();
    after(300);
    await getAccessToken(session);

    expect(await getAccessToken(session)).toBeUndefined();
    expect(asked).toBe(1);
  });

  it('leaves the request of another session alone', async () => {
    server.use(http.post(TOKEN_ENDPOINT, () => HttpResponse.json({ error: 'invalid_grant' }, { status: 400 })));
    const refused = signedIn();
    const other = signedIn();
    const jar = fakeCookies({ [SESSION_COOKIE]: other.id });
    inProgress.event = fakeEvent('/fr', { jar });
    inProgress.event.locals.session = other.session;
    after(300);

    await getAccessToken(refused.session);

    expect(inProgress.event.locals.session).toBe(other.session);
    expect(jar.deleted).toEqual([]);
    expect(getSessionStore().read(other.id)).toBeDefined();
  });
});

describe('renewal that fails without a refusal', () => {
  const failures = [
    ['the status 503', () => HttpResponse.json({ error: 'temporarily_unavailable' }, { status: 503 })],
    ['the status 500 without an OAuth error', () => new HttpResponse('Internal Server Error', { status: 500 })],
    ['the status 429', () => HttpResponse.json({ error: 'slow_down' }, { status: 429 })],
    ['no answer', () => HttpResponse.error()],
  ] as const;

  it.each(failures)('keeps the session and gives no token for %s', async (_, answer) => {
    server.use(http.post(TOKEN_ENDPOINT, answer));
    const { session, id } = signedIn();
    const jar = fakeCookies({ [SESSION_COOKIE]: id });
    inProgress.event = fakeEvent('/fr', { jar });
    inProgress.event.locals.session = session;
    after(300);

    expect(await getAccessToken(session)).toBeUndefined();

    expect(getSessionStore().read(id)?.tokens.refreshToken).toBe('refresh-1');
    expect(inProgress.event.locals.session).toBe(session);
    expect(jar.deleted).toEqual([]);
  });

  it('keeps the session when the realm cannot be discovered', async () => {
    server.use(http.get(DISCOVERY_ADDRESS, () => HttpResponse.error()));
    const { session, id } = signedIn();
    after(300);

    expect(await getAccessToken(session)).toBeUndefined();

    expect(getSessionStore().read(id)).toBeDefined();
  });

  it('is not tried again for 30 seconds, then is', async () => {
    let asked = 0;
    server.use(
      http.post(TOKEN_ENDPOINT, () => {
        asked += 1;
        return HttpResponse.json({}, { status: 503 });
      }),
    );
    const { session } = signedIn();
    after(300);
    await getAccessToken(session);
    expect(asked).toBe(1);

    after(329);
    expect(await getAccessToken(session)).toBeUndefined();
    expect(await getAccessToken(session, { fresh: true })).toBeUndefined();
    expect(asked).toBe(1);

    server.use(renewing());
    after(330);
    expect(await getAccessToken(session)).toBe('access-2');
  });

  it('pauses the session that failed only', async () => {
    server.use(
      http.post(TOKEN_ENDPOINT, () => HttpResponse.json({}, { status: 503 }), { once: true }),
      renewing(),
    );
    const failed = signedIn();
    const other = signedIn();
    after(300);
    await getAccessToken(failed.session);

    expect(await getAccessToken(other.session)).toBe('access-2');
    expect(await getAccessToken(failed.session)).toBeUndefined();
  });

  it('still gives a token that has not expired during the pause', async () => {
    server.use(http.post(TOKEN_ENDPOINT, () => HttpResponse.json({}, { status: 503 })));
    const { session } = signedIn();
    await getAccessToken(session, { fresh: true });

    expect(await getAccessToken(session)).toBe('access-1');
  });
});

describe('session that no longer exists', () => {
  it('gives no token, and makes the request a guest request', async () => {
    const { session, id } = signedIn();
    const jar = fakeCookies({ [SESSION_COOKIE]: id });
    inProgress.event = fakeEvent('/fr', { jar });
    inProgress.event.locals.session = session;
    getSessionStore().delete(id);

    expect(await getAccessToken(session)).toBeUndefined();

    expect(inProgress.event.locals.session).toBeNull();
  });

  it('gives no token to an object that is not a session of this server', async () => {
    expect(await getAccessToken({ userId: 'user-1', username: 'linnaeus', roles: ['ADMIN'] })).toBeUndefined();
  });
});
