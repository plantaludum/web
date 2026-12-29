import { API_URL } from '$app/env/private';
import { configureApiClient } from '@plantaludum/api-sdk';
import { sessionHeaders } from './session/api-headers.ts';

configureApiClient({ baseUrl: API_URL, headers: sessionHeaders });

export * from '@plantaludum/api-sdk';
