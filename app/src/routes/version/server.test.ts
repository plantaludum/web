import { afterEach, describe, expect, it, vi } from 'vitest';
import { fakeEvent } from '#lib/server/testing.ts';

afterEach(() => {
  vi.resetModules();
  vi.doUnmock('$app/env/private');
});

type Handler = (event: ReturnType<typeof fakeEvent>) => Response | Promise<Response>;

const version = async (commit?: string): Promise<Response> => {
  if (commit !== undefined) vi.doMock('$app/env/private', () => ({ BUILD_COMMIT: commit }));
  const { GET } = (await import('./+server.ts')) as unknown as { GET: Handler };
  return GET(fakeEvent('/version'));
};

describe('GET /version', () => {
  it('announces the commit the environment gives', async () => {
    const commit = '0123456789abcdef0123456789abcdef01234567';

    const answer = await version(commit);

    expect(answer.status).toBe(200);
    expect(await answer.json()).toEqual({ commit });
  });

  it('announces a value that is not a commit when the environment gives none', async () => {
    const answer = await version();

    expect(await answer.json()).toEqual({ commit: 'development' });
  });

  it('forbids a cache to keep the answer', async () => {
    const answer = await version();

    expect(answer.headers.get('cache-control')).toBe('no-store');
  });
});
