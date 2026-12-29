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

Nothing else: the repository installs, builds and passes its checks alone, without the `api`
repository and without a running API.

## Install

```bash
npm install
npx playwright install chromium
cp app/.env.example app/.env
npm run fonts:fetch
```

The second command downloads the browser of the tests, once per machine. The third gives the app
its environment: the address of the API, which no page calls yet. The last one downloads Satoshi,
the typeface of the headings, from Fontshare: its licence keeps the files out of the repository.
Without them, everything works and headings are shown in Open Sans.

## Develop

```bash
npm run dev
```

The app is at <http://localhost:5173>. It redirects to `/en` or `/fr`, the language your browser
prefers. The command also rebuilds `@plantaludum/ui` on every change.

## Check

```bash
npm run verify      # lint, types, unit and component tests, build of every package
npm run test:e2e    # builds the app, then runs the end-to-end tests against it
```

A second `npm run verify` without a change is served from the cache of Turborepo. Nothing runs
these checks on a push yet: run both before you push.

## Run the built app

```bash
npm run verify
npm run start -w @plantaludum/app
```

The app is at <http://localhost:3000>, with the environment of `app/.env`.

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
