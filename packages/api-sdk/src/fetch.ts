/** An answer of the API with a status outside 200-299. */
export class ApiError extends Error {
  readonly status: number;
  /** The parsed body of the answer, or `undefined` when the answer has none. */
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`The API answered ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

/**
 * Gives the headers of a request that does not set its own `authorization` header.
 *
 * `fresh` is true when the API has just refused the headers this provider gave for the same
 * request: the provider must then renew what it holds before it answers.
 */
type RequestHeaders = RequestInit['headers'];
export type HeadersProvider = (context: { fresh: boolean }) => RequestHeaders | Promise<RequestHeaders>;

let baseUrl: string | undefined;
let headersProvider: HeadersProvider | undefined;

/**
 * Sets the address every request is sent to, for example `http://localhost:8080`, and the
 * provider of the headers of every request. Without `headers`, a request carries only its own.
 */
export const configureApiClient = (config: { baseUrl: string; headers?: HeadersProvider }): void => {
  baseUrl = config.baseUrl.replace(/\/+$/, '');
  headersProvider = config.headers;
};

const readBody = async (response: Response): Promise<unknown> => {
  if (response.status === 204 || response.status === 205) return undefined;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('json')) {
    const text = await response.text();
    return text === '' ? undefined : JSON.parse(text);
  }
  if (contentType.startsWith('text/')) return response.text();
  const blob = await response.blob();
  return blob.size === 0 ? undefined : blob;
};

const send = async (path: string, options: RequestInit, provided: Headers | undefined): Promise<Response> => {
  if (provided === undefined) return fetch(`${baseUrl}${path}`, options);
  const headers = new Headers(provided);
  // A header of the request replaces the header of the same name the provider gave.
  new Headers(options.headers).forEach((value, name) => headers.set(name, value));
  return fetch(`${baseUrl}${path}`, { ...options, headers });
};

/**
 * Sends one request of the generated client. `path` is the path and the query built by the
 * generated code; `options.headers` are the headers of this request only.
 *
 * The headers of the provider set with `configureApiClient` are added to a request that has no
 * `authorization` header of its own. When they carry an `authorization` header and the API answers
 * 401, the provider is asked once for fresh headers and the request is sent once more with them.
 * A request without an `authorization` header, or with its own, is never sent twice.
 *
 * It returns the parsed body, and throws an `ApiError` when the API answers with an error status.
 * A request that gets no answer (network failure, aborted request) rejects with the error of
 * `fetch`, because there is no status to report.
 */
export const apiFetch = async <T>(path: string, options: RequestInit): Promise<T> => {
  if (baseUrl === undefined) {
    throw new Error('The API client has no base address: call configureApiClient() first.');
  }
  const provider = new Headers(options.headers).has('authorization') ? undefined : headersProvider;
  const provide = async (fresh: boolean): Promise<Headers | undefined> =>
    provider === undefined ? undefined : new Headers(await provider({ fresh }));

  const provided = await provide(false);
  let response = await send(path, options, provided);
  if (response.status === 401 && provided?.has('authorization')) {
    const renewed = await provide(true);
    if (renewed?.has('authorization')) {
      // The refused answer is replaced, so its body is released without being read.
      await response.body?.cancel();
      response = await send(path, options, renewed);
    }
  }
  const body = await readBody(response);
  if (!response.ok) throw new ApiError(response.status, body);
  return body as T;
};
