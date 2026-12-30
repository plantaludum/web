# Image

The web app is delivered as one container image, `ghcr.io/plantaludum/web:<commit>`. The
[`Dockerfile`](../../Dockerfile) at the root of the repository builds it.

## What it holds

| In the image        | Why                                                                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Node 26, on Debian  | The server is a Node program                                                                                                                                                 |
| `/app/build`        | The build of `app`: the server, and the files the browser loads                                                                                                              |
| `/app/node_modules` | The packages the server imports at run time, and no build tool. [`scripts/runtime-modules.ts`](../../scripts/runtime-modules.ts) copies them at the versions of the lockfile |
| `/app/scripts`      | The start command, and the script that downloads Satoshi                                                                                                                     |
| `/data`, a volume   | The session file, and the files of Satoshi once downloaded                                                                                                                   |

It holds no source, no test, no secret, and no file of Satoshi. The image is public: anyone can
pull it. [`.dockerignore`](../../.dockerignore) keeps `.env` files, session files and typeface
files out of what the build can read.

The server runs as the user `node`, not as `root`, and listens on port 3000.

The image has a health check: it requests `/version` from inside the container every 10
seconds, with Node. A container is `healthy` when the server answers.

## The typeface of the headings

Satoshi may be hosted by a site and may not be redistributed, so its files cannot be in a public
image. The start command, [`scripts/start-image.sh`](../../scripts/start-image.sh), downloads
them from Fontshare into `SATOSHI_DIR` when they are missing there, then starts the server.

- With `/data` on a volume, the download happens at the first start only.
- When the download fails, the server starts anyway. One line of the output says so, and the
  headings are shown in Open Sans until a later start downloads the files.
- The app serves the two files at `/fonts/satoshi/<file>`, from that folder.

## Configuration

The image reads its configuration from the environment. It has no configuration file.

| Variable                 | Required | Meaning                                                                                                                                          |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ORIGIN`                 | Yes      | Public address of the web app, such as `https://plantaludum.org`, without a path. The return addresses of the sign-in are built from it          |
| `API_URL`                | Yes      | Address of the API, without a path. The server calls it; the browser never does                                                                  |
| `KEYCLOAK_ISSUER_URL`    | Yes      | Address of the Keycloak realm, as Keycloak announces it: `https://<name>/realms/plantaludum`. The browser of a visitor is sent there to sign in  |
| `KEYCLOAK_CLIENT_SECRET` | Yes      | Secret of the client of the app in the realm. With a wrong value the app serves guests and nobody can sign in                                    |
| `SESSION_SECRET`         | Yes      | Key that encrypts the stored tokens: at least 32 random bytes in base64, from `openssl rand -base64 32`. A new value signs every user out        |
| `KEYCLOAK_CLIENT_ID`     | No       | Client of the app in the realm. `plantaludum-web` when it is left out                                                                            |
| `ADDRESS_HEADER`         | No       | Header the server reads the address of a visitor from, behind a proxy: `X-Forwarded-For`. Without it, every visitor has the address of the proxy |
| `XFF_DEPTH`              | No       | With `ADDRESS_HEADER=X-Forwarded-For`: the number of proxies in front of the server. `1` for one proxy                                           |
| `SESSION_DB_PATH`        | No       | Path of the session file. Set by the image: `/data/sessions.sqlite`                                                                              |
| `SATOSHI_DIR`            | No       | Folder of the files of Satoshi. Set by the image: `/data/fonts/satoshi`                                                                          |
| `PORT`                   | No       | Port the server listens on. Set by the image: `3000`                                                                                             |
| `BUILD_COMMIT`           | No       | Commit announced on `/version`. Written into the image at build: do not set it at run time                                                       |

The server refuses to start when a required variable is missing or invalid. It prints
`Invalid environment variables:` with the name of each one, and exits with the status 1.

The server sends the address of each visitor to the API, which counts its rate limits by
address. Set `ADDRESS_HEADER` and `XFF_DEPTH` only behind a proxy that replaces the header: a
client could otherwise claim any address.

Run one container only. The sessions are in one SQLite file, and a token is renewed under a
lock held in memory.

In production, the Compose file of the `api` repository sets every variable except the two
secrets, which the operator writes in `web.env` on the machine
([Configuration](https://github.com/plantaludum/api/blob/staging/docs/deployment/configuration.md)).

## Build and run it on your computer

Build, from the root of the repository:

```bash
docker build --build-arg BUILD_COMMIT="$(git rev-parse HEAD)" --tag plantaludum-web .
```

Run it with the Keycloak and the API of [Sign in](../../README.md#sign-in) started, and the
secret of the client in `app/.env`:

```bash
docker run --rm --name plantaludum-web --publish 127.0.0.1:3000:3000 \
  --volume plantaludum-web-data:/data \
  --env ORIGIN=http://localhost:3000 \
  --env API_URL=http://host.docker.internal:8081 \
  --env KEYCLOAK_ISSUER_URL=http://localhost:8095/realms/plantaludum \
  --env KEYCLOAK_CLIENT_SECRET="$(sed -n 's/^KEYCLOAK_CLIENT_SECRET=//p' app/.env)" \
  --env SESSION_SECRET="$(openssl rand -base64 32)" \
  plantaludum-web
```

The app is at <http://localhost:3000>, and <http://localhost:3000/version> answers with the
commit. Stop it with `docker stop plantaludum-web`.

A guest can use it as it is. A sign-in does not complete in this container: the server reads
the realm at `KEYCLOAK_ISSUER_URL`, and inside the container `localhost` is the container
itself. To sign in against the image, use the local variant of the stack of the `api`
repository, which runs this image behind its proxy
([`deploy/local`](https://github.com/plantaludum/api/tree/staging/deploy/local)).

To check that the image holds no typeface file and no secret:

```bash
docker run --rm --entrypoint sh plantaludum-web -c \
  'find / -xdev \( -iname "satoshi*.woff2" -o -name ".env*" -o -name "*.sqlite" \) 2>/dev/null; env | grep -i secret; echo checked'
```

It prints `checked` and nothing before it.

## Publication

The `image` job of [`ci.yml`](../../.github/workflows/ci.yml) publishes the image of a commit
of `main`, when the `commits` and `verify` jobs of that commit passed
([Continuous integration](continuous-integration.md)).

- The name is `ghcr.io/plantaludum/web:<commit>`, with the full hash of the commit. No other
  tag exists, and no tag moves: a deployment names the commit it puts into service.
- The platform is `linux/amd64`, the one of the production machine.
- `/version` of the image answers with the same commit.
- The job scans the history for secrets before it builds
  ([A finding of the secret scan](continuous-integration.md#a-finding-of-the-secret-scan)).
- A commit whose checks fail has no image, so it cannot be deployed.

Nothing is deployed by the publication: see [Deployment](deployment.md).

To check that the image of a commit exists:

```bash
docker manifest inspect ghcr.io/plantaludum/web:<commit> > /dev/null && echo published
```

### Once, on GitHub

After the first publication, a maintainer sets the package `web` to **public**, in the packages
of the organization: the production machine pulls it without an account.
