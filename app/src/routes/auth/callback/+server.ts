import { completeSignIn } from '#lib/server/auth/sign-in.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (event) => completeSignIn(event);
