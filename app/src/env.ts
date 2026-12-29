import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

const absoluteUrl = (value: string | undefined): string => {
  if (!value || !URL.canParse(value)) {
    throw new Error('expected the address of the API, for example http://localhost:8080');
  }
  return value;
};

export const variables = defineEnvVars({
  API_URL: {
    description: 'Address of the Plantaludum API, without a path. Read by the server only.',
    // The build runs without a deployment environment, so the address is only required at start.
    schema: building ? (value: string | undefined) => value ?? '' : absoluteUrl,
  },
});
