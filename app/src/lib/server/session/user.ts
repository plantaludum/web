import { getRequestEvent } from '$app/server';
import type { Role } from './store.ts';

/** What the browser learns of a session. */
export interface SessionUserView {
  id: string;
  username: string;
  roles: Role[];
}

/**
 * The user of the session of the request in progress, or `null` for a guest. The fields are
 * copied one by one, so that a field added to the session never reaches the browser by itself.
 */
export const sessionUser = (): SessionUserView | null => {
  const session = getRequestEvent().locals.session;
  return session === null ? null : { id: session.userId, username: session.username, roles: session.roles };
};
