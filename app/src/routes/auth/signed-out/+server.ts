import { returnAfterSignOut } from '#lib/server/auth/sign-out.ts';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = (event) => returnAfterSignOut(event);
