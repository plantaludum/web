import { deLocalizeUrl } from '#lib/paraglide/runtime.js';
import type { Reroute } from '@sveltejs/kit/hooks';

// Routes are written once, without a language segment: the prefix is removed before routing.
export const reroute: Reroute = ({ url }) => deLocalizeUrl(url).pathname;
