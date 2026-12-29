import { KEYCLOAK_ISSUER_URL } from '$app/env/private';

const FORM_ACTION = "form-action 'self'";

/**
 * Adds the origin of Keycloak to the `form-action` directive of the policy SvelteKit wrote. The
 * sign-out form is posted to the app, which redirects it to Keycloak, and Chromium applies the
 * directive to the redirect too. The origin is known at start only, and the policy of
 * `vite.config.ts` is written at build.
 */
const allowSignOutRedirect = (policy: string): string =>
  policy.replace(FORM_ACTION, `${FORM_ACTION} ${new URL(KEYCLOAK_ISSUER_URL).origin}`);

/**
 * Sets the security headers of an answer. `personal` is true for an answer made for a session or
 * by the sign-in: no cache may keep it.
 */
export const hardened = (response: Response, { personal }: { personal: boolean }): Response => {
  // The headers of a redirect made with Response.redirect() cannot be changed.
  const answer = new Response(response.body, response);
  answer.headers.set('x-content-type-options', 'nosniff');
  answer.headers.set('referrer-policy', 'strict-origin-when-cross-origin');
  if (personal) answer.headers.set('cache-control', 'private, no-store');
  const policy = answer.headers.get('content-security-policy');
  if (policy !== null) answer.headers.set('content-security-policy', allowSignOutRedirect(policy));
  return answer;
};
