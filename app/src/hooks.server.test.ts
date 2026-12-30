import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { handle, init } from './hooks.server.ts';
import { clock } from './lib/server/clock.ts';
import { openSession, SESSION_COOKIE, sessionIdOf, type CurrentSession } from './lib/server/session/current.ts';
import { forgetSessionStore, getSessionStore } from './lib/server/session/sessions.ts';
import { fakeCookies, fakeEvent, type FakeCookies } from './lib/server/testing.ts';

// Any request to Keycloak or to the API fails the test: the hook reads the session file only.
const server = setupServer();
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterAll(() => server.close());

const start = Temporal.Instant.from('2026-03-01T10:00:00Z');
let now = start;

beforeEach(() => {
  now = start;
  vi.spyOn(clock, 'now').mockImplementation(() => now);
});
afterEach(() => {
  forgetSessionStore();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const signedIn = (): { id: string; session: CurrentSession } => {
  const session = openSession(
    fakeCookies().cookies,
    { id: 'user-1', username: 'linnaeus', roles: ['USER', 'MODERATOR'] },
    {
      accessToken: 'access-1',
      refreshToken: 'refresh-1',
      idToken: 'id-1',
      // The token has expired: reading the session must not renew it.
      accessExpiresAt: start.subtract({ seconds: 3600 }),
    },
  );
  return { id: sessionIdOf(session) as string, session };
};

const POLICY =
  "default-src 'self'; script-src 'self' 'nonce-abc'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; " +
  "connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

/** Sends a request through the hook, to a page that answers with the policy SvelteKit writes. */
const visit = async (path: string, jar: FakeCookies = fakeCookies()) => {
  const event = fakeEvent(path, { jar });
  let seen: CurrentSession | null | undefined;
  const response = await handle({
    event,
    resolve: async (resolved) => {
      seen = resolved.locals.session;
      return new Response('<html lang="%lang%">', {
        headers: { 'content-type': 'text/html', 'content-security-policy': POLICY },
      });
    },
  });
  return { response, session: seen, jar, event };
};

describe('session of the request', () => {
  it('is the user of the session the cookie names', async () => {
    const { id } = signedIn();

    const { session, jar } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(session).toEqual({ userId: 'user-1', username: 'linnaeus', roles: ['USER', 'MODERATOR'] });
    expect(jar.deleted).toEqual([]);
  });

  it('is empty without a cookie', async () => {
    signedIn();

    const { session, jar } = await visit('/fr');

    expect(session).toBeNull();
    expect(jar.set).toEqual([]);
    expect(jar.deleted).toEqual([]);
  });

  it('is empty for a cookie without a session, and the cookie is removed', async () => {
    signedIn();

    const { session, jar } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: 'a-session-that-does-not-exist' }));

    expect(session).toBeNull();
    expect(jar.deleted).toEqual([{ name: SESSION_COOKIE, options: { path: '/' } }]);
  });

  it('is empty for a session ended since the cookie was sent', async () => {
    const { id } = signedIn();
    getSessionStore().delete(id);

    const { session, jar } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(session).toBeNull();
    expect(jar.deleted).toEqual([{ name: SESSION_COOKIE, options: { path: '/' } }]);
  });

  it('is read for an address of the sign-in too', async () => {
    const { id } = signedIn();

    const { session } = await visit('/auth/signed-out', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(session?.username).toBe('linnaeus');
  });
});

describe('session cookie', () => {
  it('is not sent again on the day the session was last used', async () => {
    const { id } = signedIn();
    now = Temporal.Instant.from('2026-03-01T23:59:59Z');

    const { jar } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(jar.set).toEqual([]);
  });

  it('is sent for 30 more days when the session is used on a later day', async () => {
    const { id } = signedIn();
    now = Temporal.Instant.from('2026-03-02T00:00:01Z');

    const { jar } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(jar.set).toEqual([
      { name: SESSION_COOKIE, value: id, options: { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 2_592_000 } },
    ]);
    expect(getSessionStore().read(id)?.lastUsedAt.equals(now)).toBe(true);

    const again = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: id }));
    expect(again.jar.set).toEqual([]);
  });
});

describe('headers of an answer', () => {
  it('are the security headers, without a cache rule, for a guest', async () => {
    const { response } = await visit('/fr');

    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('cache-control')).toBeNull();
    expect(await response.text()).toBe('<html lang="%lang%">');
  });

  it('forbid any cache to keep an answer made for a session', async () => {
    const { id } = signedIn();

    const { response } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  });

  it('let a cache keep a file of the heading typeface asked with a session cookie', async () => {
    const { id } = signedIn();

    const { response } = await visit('/fonts/satoshi/Satoshi-Variable.woff2', fakeCookies({ [SESSION_COOKIE]: id }));

    expect(response.headers.get('cache-control')).toBeNull();
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });

  it('forbid any cache to keep the answer that ends a session', async () => {
    const { response } = await visit('/fr', fakeCookies({ [SESSION_COOKIE]: 'a-session-that-does-not-exist' }));

    expect(response.headers.get('cache-control')).toBe('private, no-store');
  });

  it('forbid any cache to keep an answer of the sign-in', async () => {
    const { response } = await visit('/auth/sign-in');

    expect(response.headers.get('cache-control')).toBe('private, no-store');
  });

  it('allow the sign-out form to be redirected to Keycloak, and to nothing else', async () => {
    const { response } = await visit('/fr');

    expect(response.headers.get('content-security-policy')).toBe(`${POLICY} https://keycloak.test`);
  });

  it('are set on the redirect to a language too', async () => {
    const event = fakeEvent('/quizzes');
    event.request.headers.set('sec-fetch-dest', 'document');

    const response = await handle({ event, resolve: async () => new Response('not reached') });

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://app.test/en/quizzes');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  });
});

describe('start of the server', () => {
  it('opens the session file and deletes the sessions unused for 30 days, now and once a day', () => {
    vi.useFakeTimers();
    const store = getSessionStore();
    const stale = signedIn();
    now = start.add({ hours: 30 * 24 }).add({ seconds: 1 });
    const recent = signedIn();

    init();

    expect(store.read(stale.id)).toBeUndefined();
    expect(store.read(recent.id)).toBeDefined();

    now = now.add({ hours: 30 * 24 }).add({ seconds: 1 });
    vi.advanceTimersByTime(24 * 60 * 60 * 1000);

    expect(store.read(recent.id)).toBeUndefined();
  });
});
