import { KEYCLOAK_CLIENT_ID, KEYCLOAK_CLIENT_SECRET, KEYCLOAK_ISSUER_URL } from '$app/env/private';
import * as oidc from 'openid-client';

const LOOPBACK_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);
const REQUEST_TIMEOUT_SECONDS = 10;

let known: oidc.Configuration | undefined;
let discovery: Promise<oidc.Configuration> | undefined;

const discover = async (): Promise<oidc.Configuration> => {
  const issuer = new URL(KEYCLOAK_ISSUER_URL);
  // openid-client refuses http. A development Keycloak has no certificate, and is on this machine.
  const insecure = issuer.protocol === 'http:' && LOOPBACK_HOSTS.has(issuer.hostname);
  return oidc.discovery(issuer, KEYCLOAK_CLIENT_ID, undefined, oidc.ClientSecretPost(KEYCLOAK_CLIENT_SECRET), {
    execute: insecure ? [oidc.allowInsecureRequests] : [],
    timeout: REQUEST_TIMEOUT_SECONDS,
  });
};

/**
 * The configuration of the realm, discovered at the first call and kept in memory. A failed
 * discovery rejects and is not kept: the next call tries again.
 */
export const getRealm = (): Promise<oidc.Configuration> => {
  if (known !== undefined) return Promise.resolve(known);
  discovery ??= discover()
    .then((configuration) => (known = configuration))
    .finally(() => {
      discovery = undefined;
    });
  return discovery;
};

/** The configuration of the realm when a discovery already succeeded, without a network call. */
export const knownRealm = (): oidc.Configuration | undefined => known;

/** Forgets the discovered configuration. For tests. */
export const forgetRealm = (): void => {
  known = undefined;
  discovery = undefined;
};
