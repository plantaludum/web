import type * as oidc from 'openid-client';
import type { SessionTokens } from '../session/store.ts';

type TokenResponse = oidc.TokenEndpointResponse & oidc.TokenEndpointResponseHelpers;

/**
 * The tokens to store from an answer of the token endpoint received at `now`. `previous` gives
 * the refresh token and the ID token of the session when a renewal returns none.
 */
export const tokensOf = (
  response: TokenResponse,
  now: Temporal.Instant,
  previous?: Pick<SessionTokens, 'refreshToken' | 'idToken'>,
): SessionTokens => {
  const refreshToken = response.refresh_token ?? previous?.refreshToken;
  const idToken = response.id_token ?? previous?.idToken;
  const expiresIn = response.expiresIn();
  if (refreshToken === undefined || idToken === undefined || expiresIn === undefined) {
    throw new Error('The token endpoint answered without a refresh token, an ID token or a life of the access token.');
  }
  return {
    accessToken: response.access_token,
    refreshToken,
    idToken,
    accessExpiresAt: now.add({ seconds: expiresIn }),
  };
};
