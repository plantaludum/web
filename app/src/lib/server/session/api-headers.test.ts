import { getGetUserInfoMockHandler } from '@plantaludum/api-sdk/mocks';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { getStatus } from '../api.ts';
import { forgetRealm } from '../auth/realm.ts';
import { clock } from '../clock.ts';
import { discoveryHandler, fakeCookies, fakeEvent, inProgress, TOKEN_ENDPOINT, tokenAnswer } from '../testing.ts';
import { forgetRenewals } from './access-token.ts';
import { openSession, type CurrentSession } from './current.ts';
import { forgetSessionStore } from './sessions.ts';

vi.mock('$app/server', async () => ({ getRequestEvent: (await import('../testing.ts')).getFakeRequestEvent }));

const server = setupServer();
const start = Temporal.Instant.from('2026-03-01T10:00:00Z');
let now = start;
/** The `authorization` header of each request the API received, `null` for a request without one. */
let received: (string | null)[];
/** The `x-forwarded-for` header of each request the API received, `null` for a request without one. */
let addresses: (string | null)[];

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  now = start;
  received = [];
  addresses = [];
  vi.spyOn(clock, 'now').mockImplementation(() => now);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(
    discoveryHandler(),
    http.get('*/api/v1/status', ({ request }) => {
      received.push(request.headers.get('authorization'));
      addresses.push(request.headers.get('x-forwarded-for'));
      return HttpResponse.json({ status: 'UP' });
    }),
    getGetUserInfoMockHandler(),
  );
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

const sessionOf = (account: string): CurrentSession =>
  openSession(
    fakeCookies().cookies,
    { id: `user-${account}`, username: account, roles: ['USER'] },
    {
      accessToken: `access-of-${account}`,
      refreshToken: `refresh-of-${account}`,
      idToken: `id-of-${account}`,
      accessExpiresAt: start.add({ seconds: 300 }),
    },
  );

const requestFor = (session: CurrentSession | null, address?: string | null): void => {
  inProgress.event = fakeEvent('/fr', { address });
  inProgress.event.locals.session = session;
};

describe('request to the API', () => {
  it('carries the token of the session for a signed-in user', async () => {
    requestFor(sessionOf('a'));

    await getStatus();

    expect(received).toEqual(['Bearer access-of-a']);
  });

  it('carries no token for a guest', async () => {
    requestFor(null);

    await getStatus();

    expect(received).toEqual([null]);
  });

  it('carries no token outside a request', async () => {
    sessionOf('a');

    await getStatus();

    expect(received).toEqual([null]);
  });

  it('carries the token of each session for requests in progress at the same time', async () => {
    const a = sessionOf('a');
    const b = sessionOf('b');

    requestFor(a);
    const first = getStatus();
    requestFor(b);
    const second = getStatus();
    await Promise.all([first, second]);

    expect(received.toSorted()).toEqual(['Bearer access-of-a', 'Bearer access-of-b']);
  });
});

describe('address of the visitor', () => {
  it('is sent with the request of a guest', async () => {
    requestFor(null, '198.51.100.4');

    await getStatus();

    expect(addresses).toEqual(['198.51.100.4']);
  });

  it('is sent with the request of a signed-in user, next to the token', async () => {
    requestFor(sessionOf('a'), '198.51.100.5');

    await getStatus();

    expect(addresses).toEqual(['198.51.100.5']);
    expect(received).toEqual(['Bearer access-of-a']);
  });

  it('is not sent outside a request', async () => {
    await getStatus();

    expect(addresses).toEqual([null]);
  });

  it('is the address of each visitor for requests in progress at the same time', async () => {
    requestFor(null, '198.51.100.4');
    const first = getStatus();
    requestFor(null, '198.51.100.5');
    const second = getStatus();
    await Promise.all([first, second]);

    expect(addresses.toSorted()).toEqual(['198.51.100.4', '198.51.100.5']);
  });

  it('is left out when the server does not know it, and the request is still sent', async () => {
    requestFor(null, null);

    await getStatus();

    expect(addresses).toEqual([null]);
  });
});

describe('account switch', () => {
  it('sends no request with the token of the previous account', async () => {
    requestFor(sessionOf('a'));
    await getStatus();

    requestFor(null);
    await getStatus();
    requestFor(sessionOf('b'));
    await getStatus();
    await getStatus();

    expect(received).toEqual(['Bearer access-of-a', null, 'Bearer access-of-b', 'Bearer access-of-b']);
  });
});

describe('token the API refuses', () => {
  it('is renewed, and the request is sent once more with the new token', async () => {
    server.use(
      http.get('*/api/v1/status', ({ request }) => {
        received.push(request.headers.get('authorization'));
        return request.headers.get('authorization') === 'Bearer access-2'
          ? HttpResponse.json({ status: 'UP' })
          : HttpResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });
      }),
      http.post(TOKEN_ENDPOINT, () => HttpResponse.json(tokenAnswer({ access_token: 'access-2' }))),
    );
    requestFor(sessionOf('a'));

    await expect(getStatus()).resolves.toEqual({ status: 'UP' });

    expect(received).toEqual(['Bearer access-of-a', 'Bearer access-2']);
  });
});

describe('token that cannot be renewed', () => {
  it('lets the request go without a token when Keycloak is in error, and keeps the user signed in', async () => {
    server.use(http.post(TOKEN_ENDPOINT, () => HttpResponse.json({}, { status: 503 })));
    const session = sessionOf('a');
    requestFor(session);
    now = start.add({ seconds: 300 });

    await getStatus();

    expect(received).toEqual([null]);
    expect(inProgress.event?.locals.session).toBe(session);
  });

  it('lets the request go without a token when Keycloak refuses the session, and makes the user a guest', async () => {
    server.use(http.post(TOKEN_ENDPOINT, () => HttpResponse.json({ error: 'invalid_grant' }, { status: 400 })));
    requestFor(sessionOf('a'));
    now = start.add({ seconds: 300 });

    await getStatus();

    expect(received).toEqual([null]);
    expect(inProgress.event?.locals.session).toBeNull();
  });
});
