import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { expect, it } from 'vitest';
import { reroute } from './hooks.ts';

const visit = async (path: string) => {
  let resolved: string | undefined;
  const response = await paraglideMiddleware(
    new Request(`http://app.test${path}`, { headers: { 'sec-fetch-dest': 'document', accept: 'text/html' } }),
    ({ request }) => {
      resolved = new URL(request.url).pathname + new URL(request.url).search;
      return new Response('resolved');
    },
  );
  return { resolved, status: response.status, location: response.headers.get('location') };
};

it('redirects a page without a language to its localized address', async () => {
  expect(await visit('/quizzes')).toMatchObject({
    resolved: undefined,
    status: 307,
    location: 'http://app.test/en/quizzes',
  });
});

it.each(['/auth/callback?code=abc&state=def', '/auth/sign-in?returnTo=%2Ffr', '/auth/signed-out'])(
  'neither redirects %s to a language nor changes it',
  async (path) => {
    expect(await visit(path)).toEqual({ resolved: path, status: 200, location: null });
  },
);

it('routes the addresses of the sign-in as they are written', () => {
  const route = (path: string) => reroute({ url: new URL(`http://app.test${path}`) } as Parameters<typeof reroute>[0]);

  expect(route('/auth/callback')).toBe('/auth/callback');
  expect(route('/auth/sign-in')).toBe('/auth/sign-in');
  expect(route('/fr/quizzes')).toBe('/quizzes');
});
