import type { Cookies } from '@sveltejs/kit';
import { getSealer } from '../session/sessions.ts';

/** What a sign-in started in this browser must find again when Keycloak answers. */
export interface Attempt {
  state: string;
  nonce: string;
  verifier: string;
  returnTo: string;
}

const ATTEMPT_COOKIE = 'plantaludum_attempt';
const RETURN_COOKIE = 'plantaludum_return';

// Both cookies are sent to /auth/* only: no page needs them.
const base = { path: '/auth', httpOnly: true, sameSite: 'lax' } as const;
const ATTEMPT_SECONDS = 10 * 60;
const RETURN_SECONDS = 5 * 60;

/** Keeps the attempt in a sealed cookie. A second attempt replaces the first. */
export const rememberAttempt = (cookies: Cookies, attempt: Attempt): void => {
  cookies.set(ATTEMPT_COOKIE, getSealer().seal('attempt-cookie', JSON.stringify(attempt)), {
    ...base,
    maxAge: ATTEMPT_SECONDS,
  });
};

/** The attempt of this browser, which is then forgotten: an answer of Keycloak is checked once. */
export const takeAttempt = (cookies: Cookies): Attempt | undefined => {
  const sealed = cookies.get(ATTEMPT_COOKIE);
  if (sealed === undefined) return undefined;
  cookies.delete(ATTEMPT_COOKIE, { path: base.path });
  const opened = getSealer().open('attempt-cookie', sealed);
  return opened === undefined ? undefined : (JSON.parse(opened) as Attempt);
};

/** Keeps the page to show once Keycloak has ended its own session. */
export const rememberReturn = (cookies: Cookies, returnTo: string): void => {
  cookies.set(RETURN_COOKIE, getSealer().seal('return-cookie', returnTo), { ...base, maxAge: RETURN_SECONDS });
};

export const takeReturn = (cookies: Cookies): string | undefined => {
  const sealed = cookies.get(RETURN_COOKIE);
  if (sealed === undefined) return undefined;
  cookies.delete(RETURN_COOKIE, { path: base.path });
  return getSealer().open('return-cookie', sealed);
};
