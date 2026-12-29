import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DISCOVERY_ADDRESS, discoveryDocument, ISSUER } from '../testing.ts';

const server = setupServer();
let discoveries = 0;
const answering = (issuer = ISSUER) =>
  http.get(`${issuer}/.well-known/openid-configuration`, () => {
    discoveries += 1;
    return HttpResponse.json(discoveryDocument(issuer));
  });

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  discoveries = 0;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
  vi.resetModules();
  vi.doUnmock('$app/env/private');
});
afterAll(() => server.close());

const realmOf = async (issuer?: string) => {
  if (issuer !== undefined) {
    vi.doMock('$app/env/private', () => ({
      KEYCLOAK_ISSUER_URL: issuer,
      KEYCLOAK_CLIENT_ID: 'plantaludum-web',
      KEYCLOAK_CLIENT_SECRET: 'secret',
    }));
  }
  return import('./realm.ts');
};

describe('configuration of the realm', () => {
  it('is not asked for when the module is loaded: the server starts without Keycloak', async () => {
    const realm = await realmOf();

    expect(discoveries).toBe(0);
    expect(realm.knownRealm()).toBeUndefined();
  });

  it('is discovered at the first use, with the client and its secret', async () => {
    server.use(answering());
    const { getRealm } = await realmOf();

    const configuration = await getRealm();

    expect(configuration.serverMetadata().token_endpoint).toBe(`${ISSUER}/protocol/openid-connect/token`);
    expect(configuration.clientMetadata().client_id).toBe('plantaludum-web');
  });

  it('is kept in memory after the first use', async () => {
    server.use(answering());
    const { getRealm, knownRealm } = await realmOf();

    const first = await getRealm();
    const second = await getRealm();

    expect(second).toBe(first);
    expect(knownRealm()).toBe(first);
    expect(discoveries).toBe(1);
  });

  it('is discovered once for simultaneous first uses', async () => {
    server.use(answering());
    const { getRealm } = await realmOf();

    const [first, second] = await Promise.all([getRealm(), getRealm()]);

    expect(second).toBe(first);
    expect(discoveries).toBe(1);
  });

  it('is asked for again after a discovery that failed', async () => {
    server.use(
      http.get(DISCOVERY_ADDRESS, () => HttpResponse.json({}, { status: 503 }), { once: true }),
      answering(),
    );
    const { getRealm, knownRealm } = await realmOf();

    await expect(getRealm()).rejects.toThrow();
    expect(knownRealm()).toBeUndefined();

    await expect(getRealm()).resolves.toBeDefined();
    expect(discoveries).toBe(1);
  });

  it('is asked for again after a Keycloak that did not answer', async () => {
    server.use(
      http.get(DISCOVERY_ADDRESS, () => HttpResponse.error(), { once: true }),
      answering(),
    );
    const { getRealm } = await realmOf();

    await expect(getRealm()).rejects.toThrow();
    await expect(getRealm()).resolves.toBeDefined();
  });
});

describe('issuer without https', () => {
  it.each(['http://localhost:8095/realms/plantaludum', 'http://127.0.0.1:8095/realms/plantaludum'])(
    'is accepted on this machine: %s',
    async (issuer) => {
      server.use(answering(issuer));
      const { getRealm } = await realmOf(issuer);

      await expect(getRealm()).resolves.toBeDefined();
    },
  );

  it('is refused on another machine, without a request', async () => {
    const issuer = 'http://keycloak.example/realms/plantaludum';
    server.use(answering(issuer));
    const { getRealm } = await realmOf(issuer);

    await expect(getRealm()).rejects.toThrow(/HTTPS/i);
    expect(discoveries).toBe(0);
  });

  it('lets no later request of the realm go to http either', async () => {
    const issuer = 'https://keycloak.example/realms/plantaludum';
    server.use(
      http.get(`${issuer}/.well-known/openid-configuration`, () =>
        HttpResponse.json({ ...discoveryDocument(issuer), token_endpoint: 'http://keycloak.example/token' }),
      ),
    );
    const { getRealm } = await realmOf(issuer);
    const oidc = await import('openid-client');

    await expect(oidc.refreshTokenGrant(await getRealm(), 'refresh')).rejects.toThrow(/HTTPS/i);
  });
});
