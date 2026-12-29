import { ensureTemporal } from '#lib/temporal.ts';
import type { ClientInit } from '@sveltejs/kit/hooks';

export const init: ClientInit = () => ensureTemporal();
