import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiFetch, configureApiClient } from './fetch';

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  configureApiClient({ baseUrl: 'http://api.test/' });
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
});

describe('apiFetch', () => {
  it('returns the JSON body of a 200 and sends the request to the base address', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 'q1' }));

    const body = await apiFetch<{ id: string }>('/api/v1/quizzes/q1', {
      method: 'GET',
      headers: { authorization: 'Bearer token' },
    });

    expect(body).toEqual({ id: 'q1' });
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('http://api.test/api/v1/quizzes/q1', {
      method: 'GET',
      headers: { authorization: 'Bearer token' },
    });
  });

  it('returns undefined for a 204 without a body', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiFetch('/api/v1/quizzes/q1', { method: 'DELETE' })).resolves.toBeUndefined();
  });

  it('throws an ApiError with the status and the JSON body of a 4xx', async () => {
    fetchMock.mockResolvedValue(Response.json({ code: 'QUIZ_NOT_FOUND' }, { status: 404 }));

    const error = await apiFetch('/api/v1/quizzes/q1', { method: 'GET' }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, body: { code: 'QUIZ_NOT_FOUND' } });
  });

  it('rejects with the error of fetch on a network failure', async () => {
    const failure = new TypeError('fetch failed');
    fetchMock.mockRejectedValue(failure);

    await expect(apiFetch('/api/v1/status', { method: 'GET' })).rejects.toBe(failure);
  });
});
