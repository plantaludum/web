# Plantaludum web

The web app of Plantaludum, which helps people learn to recognise
plants through quizzes. It is the app for players on a computer, for botanists who enter
information about species, and for the people who manage the platform.

The repository is a monorepo:

| Path               | Package                | Holds                                                                 |
| ------------------ | ---------------------- | --------------------------------------------------------------------- |
| `app/`             | `@plantaludum/app`     | The app: SvelteKit 3, Svelte 5, TypeScript.                           |
| `packages/ui`      | `@plantaludum/ui`      | The component library. [README](packages/ui/README.md)                |
| `packages/api-sdk` | `@plantaludum/api-sdk` | The generated client of the API. [README](packages/api-sdk/README.md) |
| `packages/config`  | `@plantaludum/config`  | The shared ESLint, Prettier and TypeScript configuration.             |

## Prerequisites

Node 26 and npm. With [nvm](https://github.com/nvm-sh/nvm), `nvm use` picks the version of
`.nvmrc`. An older Node is refused at install.

Nothing else to install, build and check the repository: it passes its checks alone, without the
`api` repository and without a running API. Signing in needs the Keycloak and the API of the `api`
repository: see [Sign in](#sign-in).

## Install

```bash
npm install
npx playwright install chromium
cp app/.env.example app/.env
npm run fonts:fetch
```

The second command downloads the browser of the tests, once per machine. The third gives the app
its environment. The last one downloads Satoshi, the typeface of the headings, from Fontshare: its
licence keeps the files out of the repository. Without them, everything works and headings are
shown in Open Sans. The app refuses to start until `app/.env` holds the two secrets of the next
section.

## Environment

`app/.env` is read by `npm run dev` and by `npm run start -w @plantaludum/app`. It is never
committed.

| Variable                 | Content                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------ |
| `API_URL`                | Address of the API, without a path. `http://localhost:8081` with the API of `api`.                     |
| `ORIGIN`                 | Public address of the built app. `npm run dev` does not read it.                                       |
| `KEYCLOAK_ISSUER_URL`    | Address of the Keycloak realm. `http://localhost:8095/realms/plantaludum` in development.              |
| `KEYCLOAK_CLIENT_ID`     | Client of the app in the realm. `plantaludum-web` when it is left out.                                 |
| `KEYCLOAK_CLIENT_SECRET` | Secret of that client. Required.                                                                       |
| `SESSION_SECRET`         | Key that encrypts the stored tokens: at least 32 random bytes in base64. Required.                     |
| `SESSION_DB_PATH`        | Path of the session file, relative to `app/`. `data/sessions.sqlite` when it is left out.              |
| `SATOSHI_DIR`            | Folder of the files of Satoshi downloaded after the build. `static/fonts/satoshi` when it is left out. |
| `BUILD_COMMIT`           | Commit announced on `/version`. Set by the image; `development` when it is left out.                   |

Make a `SESSION_SECRET` with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

To only look at the app as a guest, any value is enough for `KEYCLOAK_CLIENT_SECRET`: the app
starts, serves guests, and nobody can sign in.

The server keeps the sessions in one SQLite file, `app/data/sessions.sqlite`, created at start and
ignored by git. It holds the tokens of the signed-in users, encrypted with `SESSION_SECRET`, and
never the id a browser sends. Losing the file, or changing or losing `SESSION_SECRET`, signs every
user out and breaks nothing else: they sign in again. The file needs no backup.

## Sign in

Signing in needs the Keycloak and the API of the `api` repository, cloned next to this one. Its
[README](../api/README.md) has the steps of a first start. Once it is set up, from `api`:

```bash
docker compose -f dev/docker-compose.yaml up -d     # Keycloak, http://localhost:8095
SERVER_PORT=8081 mvn -pl server spring-boot:run     # the API, http://localhost:8081
```

A Keycloak created before the client `plantaludum-web` existed gets it with
`dev/keycloak-dev-setup.sh` of `api`, run once. A new one has it from the start.

Then read the secret of the client in the console of Keycloak, <http://localhost:8095/admin/>,
realm `plantaludum`: Clients, `plantaludum-web`, Credentials, Client Secret. Write it in
`app/.env` as `KEYCLOAK_CLIENT_SECRET`, with a `SESSION_SECRET`, and start the app: "Create an
account" in its header opens the registration page of Keycloak. The
[realm guide](../api/docs/keycloak-realm.md) of `api` describes the client.

## Develop

```bash
npm run dev
```

The app is at <http://localhost:5173>. It redirects to `/en` or `/fr`, the language your browser
prefers. The command also rebuilds `@plantaludum/ui` on every change.

## Check

```bash
npm run verify             # lint, types, unit and component tests, build of every package
npm run test:e2e           # builds the app, then runs the end-to-end tests that need no backend
npm run test:e2e:session   # builds the app, then runs the end-to-end tests of the session
```

A second `npm run verify` without a change is served from the cache of Turborepo. The first two
run on every push, with the format check: run them before you push
([Continuous integration](docs/delivery/continuous-integration.md)). No workflow runs the third.

`npm run test:e2e:session` signs in for real: it needs the Keycloak and the API of
[Sign in](#sign-in) running, and `KEYCLOAK_CLIENT_SECRET` in `app/.env`. It stops before its first
test, with the commands to run, when one of them is missing. Each test registers its own account
in the realm, named `e2e-…`: the tests need no account, and leave theirs behind.

## Run the built app

```bash
npm run verify
npm run start -w @plantaludum/app
```

The app is at <http://localhost:3000>, with the environment of `app/.env`.

## Delivery

[docs/delivery](docs/delivery/README.md) says how a change is verified on each push, what the
container image of the app holds and how to run it, and how a commit is put into production.

## Conventions

[AGENTS.md](AGENTS.md) holds the source map, the rules, the tests a change must add and every
command. It also says how the app calls the API: on the server only, through
`@plantaludum/api-sdk`.

The specs of the app live in the `specs` repository of Plantaludum, under `openspec/specs/web/`.

## Licences

| Path                                                 | Licence                                                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| The repository and `app/`                            | [AGPL 3.0](LICENSE)                                                                         |
| `packages/ui`, `packages/api-sdk`, `packages/config` | Apache 2.0, in the `LICENSE` of each package, so that other projects can reuse the packages |

Satoshi is under none of them, and is neither in the repository nor in the package.
