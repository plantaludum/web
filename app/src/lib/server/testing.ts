/** Helpers of the unit tests of the server: a fake request, and a Keycloak answered by MSW. */
import type { Cookies, RequestEvent } from '@sveltejs/kit';
import { http, HttpResponse, type JsonBodyType } from 'msw';

export const ISSUER = 'https://keycloak.test/realms/plantaludum';
export const ORIGIN = 'http://app.test';
const ENDPOINTS = `${ISSUER}/protocol/openid-connect`;
export const TOKEN_ENDPOINT = `${ENDPOINTS}/token`;
export const REVOCATION_ENDPOINT = `${ENDPOINTS}/revoke`;
export const AUTHORIZATION_ENDPOINT = `${ENDPOINTS}/auth`;
export const END_SESSION_ENDPOINT = `${ENDPOINTS}/logout`;
export const DISCOVERY_ADDRESS = `${ISSUER}/.well-known/openid-configuration`;

export const discoveryDocument = (issuer = ISSUER) => ({
  issuer,
  authorization_endpoint: `${issuer}/protocol/openid-connect/auth`,
  token_endpoint: `${issuer}/protocol/openid-connect/token`,
  revocation_endpoint: `${issuer}/protocol/openid-connect/revoke`,
  end_session_endpoint: `${issuer}/protocol/openid-connect/logout`,
  jwks_uri: `${issuer}/protocol/openid-connect/certs`,
  response_types_supported: ['code'],
  subject_types_supported: ['public'],
  id_token_signing_alg_values_supported: ['RS256'],
  code_challenge_methods_supported: ['S256'],
});

export const discoveryHandler = () => http.get(DISCOVERY_ADDRESS, () => HttpResponse.json(discoveryDocument()));

const segment = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url');

/** An ID token as Keycloak writes it. Its signature is not checked for a token received from the token endpoint. */
export const idToken = (claims: Record<string, unknown> = {}): string => {
  const now = Math.floor(Date.now() / 1000);
  const payload = { iss: ISSUER, aud: 'plantaludum-web', sub: 'user-1', iat: now, exp: now + 300, ...claims };
  return `${segment({ alg: 'RS256', typ: 'JWT' })}.${segment(payload)}.c2lnbmF0dXJl`;
};

export const tokenAnswer = (overrides: Record<string, JsonBodyType> = {}) => ({
  access_token: 'access-1',
  refresh_token: 'refresh-1',
  id_token: idToken(),
  token_type: 'Bearer',
  expires_in: 300,
  ...overrides,
});

export interface CookieWrite {
  name: string;
  value?: string;
  options: Record<string, unknown>;
}

/** The cookies of a request, which record what the server sets and deletes. */
export const fakeCookies = (sent: Record<string, string> = {}) => {
  const jar = new Map(Object.entries(sent));
  const set: CookieWrite[] = [];
  const deleted: CookieWrite[] = [];
  const cookies = {
    get: (name: string) => jar.get(name),
    getAll: () => [...jar].map(([name, value]) => ({ name, value })),
    set: (name: string, value: string, options: Record<string, unknown>) => {
      jar.set(name, value);
      set.push({ name, value, options });
    },
    delete: (name: string, options: Record<string, unknown>) => {
      jar.delete(name);
      deleted.push({ name, options });
    },
    serialize: () => '',
  } as unknown as Cookies;
  return { cookies, jar, set, deleted };
};

export type FakeCookies = ReturnType<typeof fakeCookies>;

export const VISITOR_ADDRESS = '203.0.113.7';

/** A request to `path` of the app, with the cookies of `jar`, made by a visitor at `address`. */
export const fakeEvent = (
  path: string,
  {
    jar = fakeCookies(),
    form,
    remote = false,
    address = VISITOR_ADDRESS,
  }: { jar?: FakeCookies; form?: Record<string, string>; remote?: boolean; address?: string | null } = {},
): RequestEvent => {
  const url = new URL(path, ORIGIN);
  const request =
    form === undefined
      ? new Request(url)
      : new Request(url, { method: 'POST', body: new URLSearchParams(form), headers: { origin: ORIGIN } });
  return {
    url,
    request,
    cookies: jar.cookies,
    locals: { session: null },
    isRemoteRequest: remote,
    getClientAddress: () => {
      if (address === null) throw new Error('The address of the visitor is unknown.');
      return address;
    },
  } as unknown as RequestEvent;
};

/** The redirect or the error a handler of SvelteKit answered with, which it throws. */
export const thrownBy = async (run: () => unknown): Promise<{ status: number; location?: string; body?: unknown }> => {
  try {
    await run();
  } catch (thrown) {
    return thrown as { status: number; location?: string; body?: unknown };
  }
  throw new Error('The handler answered without a redirect or an error.');
};

/**
 * The request `getRequestEvent()` gives to the code under test. A test file mocks `$app/server`
 * with `requestEventMock()`, then sets `inProgress.event`. Without an event, the call throws, as
 * SvelteKit does outside a request.
 */
export const inProgress: { event: RequestEvent | undefined } = { event: undefined };

export const getFakeRequestEvent = (): RequestEvent => {
  if (inProgress.event === undefined) throw new Error('There is no request in progress.');
  return inProgress.event;
};
