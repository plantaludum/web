import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { thrownBy } from '#lib/server/testing.ts';

type Handler = (event: { params: { file: string } }) => Promise<Response>;

let folder: string;

beforeEach(async () => {
  folder = await mkdtemp(path.join(tmpdir(), 'satoshi-'));
  vi.doMock('$app/env/private', () => ({ SATOSHI_DIR: folder }));
});
afterEach(async () => {
  vi.resetModules();
  vi.doUnmock('$app/env/private');
  await rm(folder, { recursive: true });
});

const font = async (file: string): Promise<Response> => {
  const { GET } = (await import('./+server.ts')) as unknown as { GET: Handler };
  return GET({ params: { file } });
};

describe('GET /fonts/satoshi/[file]', () => {
  it('serves a file that was downloaded after the build, and lets a cache keep it', async () => {
    await writeFile(path.join(folder, 'Satoshi-Variable.woff2'), 'wOF2-normal');
    await writeFile(path.join(folder, 'Satoshi-VariableItalic.woff2'), 'wOF2-italic');

    const normal = await font('Satoshi-Variable.woff2');
    const italic = await font('Satoshi-VariableItalic.woff2');

    expect(normal.status).toBe(200);
    expect(normal.headers.get('content-type')).toBe('font/woff2');
    expect(normal.headers.get('cache-control')).toBe('public, max-age=86400');
    expect(await normal.text()).toBe('wOF2-normal');
    expect(await italic.text()).toBe('wOF2-italic');
  });

  it('answers that the file is not found while it was not downloaded', async () => {
    expect(await thrownBy(() => font('Satoshi-Variable.woff2'))).toMatchObject({ status: 404 });
  });

  it('serves no other file of the folder', async () => {
    await writeFile(path.join(folder, 'other.woff2'), 'wOF2');
    await writeFile(path.join(folder, 'secret.txt'), 'secret');

    expect(await thrownBy(() => font('other.woff2'))).toMatchObject({ status: 404 });
    expect(await thrownBy(() => font('secret.txt'))).toMatchObject({ status: 404 });
    expect(await thrownBy(() => font('../secret.txt'))).toMatchObject({ status: 404 });
  });
});
