import { API_URL } from '$app/env/private';
import { configureApiClient } from '@plantaludum/api-sdk';

configureApiClient({ baseUrl: API_URL });

export * from '@plantaludum/api-sdk';
