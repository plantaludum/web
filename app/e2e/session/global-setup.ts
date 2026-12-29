const START = `
Start them from the \`api\` repository, then run the tests again:

  docker compose -f dev/docker-compose.yaml up -d      # Keycloak, on port 8095
  SERVER_PORT=8081 mvn -pl server spring-boot:run      # the API, on port 8081

The README of \`api\` has the steps of a first start. The addresses and the secret are read from
app/.env (see app/.env.example).`;

const SECRET = `
Read it in the console of Keycloak (http://localhost:8095/admin/, realm \`plantaludum\`): Clients,
\`plantaludum-web\`, Credentials, Client Secret. Write it in app/.env:

  KEYCLOAK_CLIENT_SECRET=<the secret>`;

const TIMEOUT_MS = 5000;

const answer = async (address: string, init?: RequestInit): Promise<Response | undefined> => {
  try {
    return await fetch(address, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    return undefined;
  }
};

/**
 * Stops the run before its first test when the session tests cannot pass: without this, each
 * test fails after its timeout, on a page that only shows a guest.
 */
export default async function globalSetup(): Promise<void> {
  const { API_URL, KEYCLOAK_ISSUER_URL, KEYCLOAK_CLIENT_ID, KEYCLOAK_CLIENT_SECRET } = process.env;

  const realm = await answer(`${KEYCLOAK_ISSUER_URL}/.well-known/openid-configuration`);
  if (realm?.ok !== true) {
    throw new Error(`The session tests need Keycloak, and ${KEYCLOAK_ISSUER_URL} does not answer.\n${START}`);
  }

  const api = await answer(`${API_URL}/api/v1/status`);
  if (api?.ok !== true) {
    throw new Error(`The session tests need the API, and ${API_URL} does not answer.\n${START}`);
  }

  // A renewal with a token that does not exist: Keycloak answers 400 to a client it knows, and
  // 401 to a wrong secret.
  const { token_endpoint } = (await realm.json()) as { token_endpoint: string };
  const renewal = await answer(token_endpoint, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: 'none',
      client_id: KEYCLOAK_CLIENT_ID ?? '',
      client_secret: KEYCLOAK_CLIENT_SECRET ?? '',
    }),
  });
  if (renewal?.status !== 400) {
    throw new Error(
      `The session tests need the secret of the client \`${KEYCLOAK_CLIENT_ID}\`, and Keycloak refuses the one of app/.env.\n${SECRET}`,
    );
  }
}
