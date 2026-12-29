import { locales } from '#lib/paraglide/runtime.js';
import { redirect, type RequestEvent } from '@sveltejs/kit';
import * as oidc from 'openid-client';
import { clock } from '../clock.ts';
import { openSession, removeSessionCookie, SESSION_COOKIE } from '../session/current.ts';
import { getSessionStore } from '../session/sessions.ts';
import { rememberAttempt, takeAttempt } from './cookies.ts';
import { getRealm } from './realm.ts';
import { safeReturnTo } from './return-to.ts';
import { revokeSession } from './sign-out.ts';
import { tokensOf } from './tokens.ts';
import { readUser } from './user.ts';

const SCOPE = 'openid profile email offline_access';
const SEE_OTHER = 303;

export const callbackAddress = (origin: string): string => `${origin}/auth/callback`;

/** Whether the realm shows its registration page for `prompt=create`, which Keycloak knows from 26.1. */
const createsWithPrompt = (realm: oidc.Configuration): boolean => {
  const prompts: unknown = realm.serverMetadata().prompt_values_supported;
  return Array.isArray(prompts) && prompts.includes('create');
};

/**
 * The registration endpoint of an older Keycloak: the address of its authorization endpoint with
 * `registrations` as its last segment. It takes the parameters of an authorization request.
 */
const registrationPath = (authorizationPath: string): string => authorizationPath.replace(/\/auth$/, '/registrations');

/** The language of a page of the app, read from the first segment of its path. */
const languageOf = (path: string): string | undefined => {
  const segment = path.split(/[/?#]/)[1];
  return locales.find((locale) => locale === segment);
};

/**
 * Sends the browser to the login page of Keycloak, or to its registration page with `create`,
 * in the language of the page named by `returnTo`. When Keycloak cannot be reached, the browser
 * goes back to that page as a guest.
 */
export const startSignIn = async ({ url, cookies }: RequestEvent, { create }: { create: boolean }): Promise<never> => {
  const returnTo = safeReturnTo(url.searchParams.get('returnTo'), url.origin);
  let address: URL;
  try {
    const realm = await getRealm();
    const attempt = {
      state: oidc.randomState(),
      nonce: oidc.randomNonce(),
      verifier: oidc.randomPKCECodeVerifier(),
      returnTo,
    };
    const language = languageOf(returnTo);
    address = oidc.buildAuthorizationUrl(realm, {
      redirect_uri: callbackAddress(url.origin),
      scope: SCOPE,
      state: attempt.state,
      nonce: attempt.nonce,
      code_challenge: await oidc.calculatePKCECodeChallenge(attempt.verifier),
      code_challenge_method: 'S256',
      ...(language === undefined ? {} : { ui_locales: language }),
      ...(create && createsWithPrompt(realm) ? { prompt: 'create' } : {}),
    });
    if (create && !createsWithPrompt(realm)) address.pathname = registrationPath(address.pathname);
    rememberAttempt(cookies, attempt);
  } catch (error) {
    console.error('The sign-in could not start: the visitor stays a guest.', error);
    redirect(SEE_OTHER, returnTo);
  }
  // The address is built from the endpoint the realm declared, so its origin is the one to allow.
  redirect(SEE_OTHER, address, { external: [address.origin] });
};

/**
 * Handles the answer of Keycloak to a sign-in: checks it against the attempt of this browser,
 * gets the tokens, reads the user from the API and opens the session. An answer that matches no
 * attempt goes to the home page; any other failure goes back to the page of the attempt. Neither
 * opens a session.
 */
export const completeSignIn = async ({ url, cookies, locals }: RequestEvent): Promise<never> => {
  const attempt = takeAttempt(cookies);
  if (attempt === undefined) redirect(SEE_OTHER, '/');

  let user, tokens;
  try {
    const response = await oidc.authorizationCodeGrant(await getRealm(), url, {
      pkceCodeVerifier: attempt.verifier,
      expectedState: attempt.state,
      expectedNonce: attempt.nonce,
      idTokenExpected: true,
    });
    tokens = tokensOf(response, clock.now());
    // The call also proves that the API accepts the tokens of the client before a session exists.
    user = await readUser(tokens.accessToken);
  } catch (error) {
    // A visitor who cancels on the pages of Keycloak comes back with an error answer too.
    if (!(error instanceof oidc.AuthorizationResponseError)) {
      console.error('The sign-in failed: the visitor stays a guest.', error);
    }
    redirect(SEE_OTHER, attempt.returnTo);
  }

  const previous = cookies.get(SESSION_COOKIE);
  if (previous !== undefined) {
    const stored = getSessionStore().read(previous);
    if (stored !== undefined) await revokeSession(stored);
    getSessionStore().delete(previous);
    removeSessionCookie(cookies);
  }
  locals.session = openSession(cookies, user, tokens);
  redirect(SEE_OTHER, attempt.returnTo);
};
