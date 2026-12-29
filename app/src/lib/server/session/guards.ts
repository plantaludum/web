import { getRequestEvent } from '$app/server';
import { error, redirect } from '@sveltejs/kit';
import type { CurrentSession } from './current.ts';
import type { Role } from './store.ts';

/**
 * The session of the request in progress. A guest is sent to the sign-in, and comes back to the
 * page; a guest that calls a remote function from the browser gets the error 401.
 *
 * Call it in a remote function or in a server `load`, never in a layout: a layout does not run
 * for every request of its pages. The API checks the rights again: this decides what the app
 * shows.
 */
export const requireUser = (): CurrentSession => {
  const event = getRequestEvent();
  const session = event.locals.session;
  if (session !== null) return session;
  if (event.isRemoteRequest) error(401, 'Unauthorized');
  const page = `${event.url.pathname}${event.url.search}`;
  redirect(303, `/auth/sign-in?returnTo=${encodeURIComponent(page)}`);
};

/** The session of the request in progress, when its user has `role`. Any other user gets the error 403. */
export const requireRole = (role: Role): CurrentSession => {
  const session = requireUser();
  if (!session.roles.includes(role)) error(403, 'Forbidden');
  return session;
};
