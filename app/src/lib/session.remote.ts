import { query } from '$app/server';
import { sessionUser } from './server/session/user.ts';

/**
 * The user of the session, or `null` for a guest. It is the only thing the browser learns of a
 * session: it holds neither a token nor the id of the session.
 */
export const getSessionUser = query(() => sessionUser());
