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

  describe('with a provider of headers', () => {
    const sentHeaders = (call: number): Record<string, string> =>
      Object.fromEntries(new Headers(fetchMock.mock.calls[call]?.[1]?.headers));

    it('carries the headers of the provider, with the headers of the request', async () => {
      const provider = vi.fn(() => ({ authorization: 'Bearer token', 'x-trace': 'provider' }));
      configureApiClient({ baseUrl: 'http://api.test', headers: provider });
      fetchMock.mockResolvedValue(Response.json({}));

      await apiFetch('/api/v1/status', {
        method: 'GET',
        headers: { 'x-trace': 'request', accept: 'application/json' },
      });

      expect(provider).toHaveBeenCalledExactlyOnceWith({ fresh: false });
      expect(sentHeaders(0)).toEqual({
        authorization: 'Bearer token',
        'x-trace': 'request',
        accept: 'application/json',
      });
    });

    it('waits for a provider that answers later', async () => {
      configureApiClient({ baseUrl: 'http://api.test', headers: async () => ({ authorization: 'Bearer later' }) });
      fetchMock.mockResolvedValue(Response.json({}));

      await apiFetch('/api/v1/status', { method: 'GET' });

      expect(sentHeaders(0)).toEqual({ authorization: 'Bearer later' });
    });

    it('sends a request refused with 401 once more, with a fresh token', async () => {
      const provider = vi.fn(({ fresh }: { fresh: boolean }) => ({
        authorization: fresh ? 'Bearer fresh' : 'Bearer expired',
      }));
      configureApiClient({ baseUrl: 'http://api.test', headers: provider });
      fetchMock
        .mockResolvedValueOnce(Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }))
        .mockResolvedValueOnce(Response.json({ id: 'q1' }));

      const body = await apiFetch('/api/v1/quizzes', { method: 'POST', body: '{"name":"q"}' });

      expect(body).toEqual({ id: 'q1' });
      expect(provider.mock.calls).toEqual([[{ fresh: false }], [{ fresh: true }]]);
      expect(fetchMock).toHaveBeenCalledTimes(2);
      expect(sentHeaders(0)).toEqual({ authorization: 'Bearer expired' });
      expect(sentHeaders(1)).toEqual({ authorization: 'Bearer fresh' });
      expect(fetchMock.mock.calls[1]?.[1]?.body).toBe('{"name":"q"}');
    });

    it('sends a request only twice when the fresh token is refused too', async () => {
      configureApiClient({ baseUrl: 'http://api.test', headers: () => ({ authorization: 'Bearer token' }) });
      fetchMock.mockImplementation(async () => Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }));

      const error = await apiFetch('/api/v1/status', { method: 'GET' }).catch((e: unknown) => e);

      expect(error).toMatchObject({ status: 401, body: { code: 'UNAUTHORIZED' } });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('does not send again when the provider has no fresh token', async () => {
      const provider = vi.fn(({ fresh }: { fresh: boolean }) =>
        fresh ? undefined : { authorization: 'Bearer expired' },
      );
      configureApiClient({ baseUrl: 'http://api.test', headers: provider });
      fetchMock.mockResolvedValue(Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }));

      const error = await apiFetch('/api/v1/status', { method: 'GET' }).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(ApiError);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('does not retry a 401 to a request without a token', async () => {
      const provider = vi.fn(() => undefined);
      configureApiClient({ baseUrl: 'http://api.test', headers: provider });
      fetchMock.mockResolvedValue(Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }));

      const error = await apiFetch('/api/v1/status', { method: 'GET' }).catch((e: unknown) => e);

      expect(error).toMatchObject({ status: 401 });
      expect(provider).toHaveBeenCalledExactlyOnceWith({ fresh: false });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('leaves a request that sets its own authorization to itself', async () => {
      const provider = vi.fn(() => ({ authorization: 'Bearer of-the-provider' }));
      configureApiClient({ baseUrl: 'http://api.test', headers: provider });
      fetchMock.mockResolvedValue(Response.json({ code: 'UNAUTHORIZED' }, { status: 401 }));

      const options = { method: 'GET', headers: { authorization: 'Bearer of-the-request' } };
      const error = await apiFetch('/api/user/info', options).catch((e: unknown) => e);

      expect(error).toMatchObject({ status: 401 });
      expect(provider).not.toHaveBeenCalled();
      expect(fetchMock).toHaveBeenCalledExactlyOnceWith('http://api.test/api/user/info', options);
    });

    it('does not retry an error other than 401', async () => {
      configureApiClient({ baseUrl: 'http://api.test', headers: () => ({ authorization: 'Bearer token' }) });
      fetchMock.mockResolvedValue(Response.json({ code: 'FORBIDDEN' }, { status: 403 }));

      const error = await apiFetch('/api/v1/status', { method: 'GET' }).catch((e: unknown) => e);

      expect(error).toMatchObject({ status: 403 });
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
  });
});
