import { SATOSHI_DIR } from '$app/env/private';
import { error } from '@sveltejs/kit';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { RequestHandler } from './$types';

// Kept in sync with the names `scripts/fetch-fonts.ts` writes.
const FILES = new Set(['Satoshi-Variable.woff2', 'Satoshi-VariableItalic.woff2']);

/**
 * A file of Satoshi that was downloaded after the build. The built server serves only the static
 * files that were there at build, and the licence of Satoshi keeps its files out of the image, so
 * the image downloads them when it starts and this route serves them. A file that was there at
 * build is served as a static file, before this route.
 */
export const GET: RequestHandler = async ({ params }) => {
  if (!FILES.has(params.file)) error(404, 'Not found');
  let file: Buffer<ArrayBuffer>;
  try {
    file = await readFile(path.join(SATOSHI_DIR, params.file));
  } catch {
    // Without the file the headings fall back to the text typeface.
    error(404, 'Not found');
  }
  return new Response(file, { headers: { 'content-type': 'font/woff2', 'cache-control': 'public, max-age=86400' } });
};
