import { getGetStatusMockHandler } from '@plantaludum/api-sdk/mocks';
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, expect, it } from 'vitest';
import { ApiError, getStatus } from './api.ts';

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

it('sends a call to the address of API_URL', async () => {
  const requested: string[] = [];
  server.use(
    getGetStatusMockHandler(({ request }) => {
      requested.push(request.url);
    }),
  );

  await getStatus();

  expect(requested).toEqual(['http://api.test/api/v1/status']);
});

it('surfaces an error answer as an ApiError', async () => {
  server.use(
    http.get('http://api.test/api/v1/status', () => HttpResponse.json({ code: 'UNAVAILABLE' }, { status: 503 })),
  );

  const error = await getStatus().catch((e: unknown) => e);

  expect(error).toBeInstanceOf(ApiError);
  expect(error).toMatchObject({ status: 503, body: { code: 'UNAVAILABLE' } });
});
