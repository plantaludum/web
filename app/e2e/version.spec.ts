import { expect, test } from '@playwright/test';

test('App run on a developer machine', async ({ request }) => {
  const answer = await request.get('/version', { maxRedirects: 0 });

  expect(answer.status()).toBe(200);
  expect(answer.headers()['cache-control']).toBe('no-store');
  const { commit } = (await answer.json()) as { commit: string };
  expect(commit).toBe('development');
  expect(commit).not.toMatch(/^[0-9a-f]{7,40}$/);
});
