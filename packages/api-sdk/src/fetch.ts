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

let baseUrl: string | undefined;

/** Sets the address every request is sent to, for example `http://localhost:8080`. */
export const configureApiClient = (config: { baseUrl: string }): void => {
  baseUrl = config.baseUrl.replace(/\/+$/, '');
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

/**
 * Sends one request of the generated client. `path` is the path and the query built by the
 * generated code; `options.headers` are the headers of this request only.
 *
 * It returns the parsed body, and throws an `ApiError` when the API answers with an error status.
 * A request that gets no answer (network failure, aborted request) rejects with the error of
 * `fetch`, because there is no status to report.
 */
export const apiFetch = async <T>(path: string, options: RequestInit): Promise<T> => {
  if (baseUrl === undefined) {
    throw new Error('The API client has no base address: call configureApiClient() first.');
  }
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await readBody(response);
  if (!response.ok) throw new ApiError(response.status, body);
  return body as T;
};
