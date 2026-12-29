import { getUserInfo } from '../api.ts';
import type { SessionUser } from '../session/store.ts';

/** The user the API names for `accessToken`. Rejects when the API refuses the token or does not answer. */
export const readUser = async (accessToken: string): Promise<SessionUser> => {
  const { id, username, roles } = await getUserInfo({ headers: { authorization: `Bearer ${accessToken}` } });
  return { id, username, roles };
};
