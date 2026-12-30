import { BUILD_COMMIT } from '$app/env/private';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/**
 * The commit of the running build. The health check of the image and a deployment compare it
 * with the commit they expect, so no cache may keep the answer.
 */
export const GET: RequestHandler = () => json({ commit: BUILD_COMMIT }, { headers: { 'cache-control': 'no-store' } });
