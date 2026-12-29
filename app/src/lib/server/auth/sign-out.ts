import { redirect, type RequestEvent } from '@sveltejs/kit';
import * as oidc from 'openid-client';
import { removeSessionCookie, SESSION_COOKIE } from '../session/current.ts';
import { getSessionStore } from '../session/sessions.ts';
import type { StoredSession } from '../session/store.ts';
import { rememberReturn, takeReturn } from './cookies.ts';
import { getRealm } from './realm.ts';
import { safeReturnTo } from './return-to.ts';

const SEE_OTHER = 303;

export const signedOutAddress = (origin: string): string => `${origin}/auth/signed-out`;

/**
 * Revokes the refresh token of a session at Keycloak, which ends its offline session there.
 * Resolves with the configuration of the realm, or with `undefined` when Keycloak did not do it:
 * the failure is logged and never thrown, because it must not prevent the end of the session in
 * the app.
 */
export const revokeSession = async (session: StoredSession): Promise<oidc.Configuration | undefined> => {
  try {
    const realm = await getRealm();
    await oidc.tokenRevocation(realm, session.tokens.refreshToken, { token_type_hint: 'refresh_token' });
    return realm;
  } catch (error) {
    console.error('The session could not be revoked at Keycloak: it is ended in the app only.', error);
    return undefined;
  }
};

/**
 * Ends the session of the request: revokes it at Keycloak, deletes its row and its cookie, then
 * sends the browser to the end-session endpoint of Keycloak, which ends the browser session there
 * and returns to `/auth/signed-out`. When Keycloak did not answer the revocation, the browser
 * goes straight to the page it left: a browser sent to a server that is down would stay there.
 */
export const signOut = async ({ request, url, cookies, locals }: RequestEvent): Promise<never> => {
  const form = await request.formData();
  const page = form.get('returnTo');
  const returnTo = safeReturnTo(typeof page === 'string' ? page : null, url.origin);

  const id = cookies.get(SESSION_COOKIE);
  const stored = id === undefined ? undefined : getSessionStore().read(id);
  const realm = stored === undefined ? undefined : await revokeSession(stored);
  if (id !== undefined) {
    getSessionStore().delete(id);
    removeSessionCookie(cookies);
  }
  locals.session = null;

  if (stored === undefined || realm === undefined) redirect(SEE_OTHER, returnTo);
  rememberReturn(cookies, returnTo);
  const address = oidc.buildEndSessionUrl(realm, {
    id_token_hint: stored.tokens.idToken,
    post_logout_redirect_uri: signedOutAddress(url.origin),
  });
  redirect(SEE_OTHER, address, { external: [address.origin] });
};

/** Sends the browser that Keycloak returned after a sign-out to the page the user left. */
export const returnAfterSignOut = ({ url, cookies }: RequestEvent): never => {
  redirect(SEE_OTHER, safeReturnTo(takeReturn(cookies), url.origin));
};
