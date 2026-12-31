# Project Guidelines

## Purpose

This repository is the web app of Plantaludum: the app for players on a computer, for botanists
who enter information about species, and for administrators and moderators. It is an npm
workspaces monorepo run by Turborepo, on Node 26: a SvelteKit 3 app (Svelte 5, TypeScript, a Node
server), a component library, the generated client of the API and the shared configuration.

It holds the foundations, the component library and the session: the app serves a placeholder home
page in English and in French, in the theme of the product, to a guest or to a signed-in user, and
one command checks everything. A visitor signs in and signs up on the pages of Keycloak; the server
of the app holds the tokens, in a SQLite file, and the browser holds a session cookie only. It has
no control of the theme and no screen of the product yet.

## Specs and Changes

Specs and changes live in the `plantaludum` OpenSpec store, the `specs` repository cloned next to
this one. `openspec/config.yaml` points to it, so `openspec` commands run from here use it.

- The specs of the web app are in `openspec/specs/web/` of the `specs` repository. The rules that
  every client follows, and the contract of the API, are in `openspec/specs/<capability>/`. Read
  both before working on a capability. `openspec/specs/mobile/` is not normative for the web app.
- Start a feature from its Linear issue with the `openspec-propose` skill.
- Specs describe the current behavior. When the code and a spec disagree, reconcile them
  explicitly.
- The decisions already taken for the UI library and the delivery are in the design of the change
  `web-app-foundations` of the `specs` repository, and those of the session in the design of the
  change `web-user-session`.

## Source Map

| Path                                     | Role                                                                                                                                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/`                                   | The SvelteKit app, `@plantaludum/app`.                                                                                                                                                                             |
| `app/vite.config.ts`                     | The configuration of SvelteKit (SvelteKit 3 has no `svelte.config.js`), of Vite and of Vitest.                                                                                                                     |
| `app/src/routes/`                        | The pages. Written once, without a language segment: `src/hooks.ts` removes the prefix before routing.                                                                                                             |
| `app/src/routes/+layout.svelte`          | The layout of every page: session actions, language control, alternate links, footer, join of the guest data.                                                                                                      |
| `app/src/routes/auth/`                   | The five endpoints of the sign-in and of the sign-out. They have no language, and each one calls `lib/server/auth`.                                                                                                |
| `app/src/routes/+error.svelte`           | The "page not found" page, and the page of any other error.                                                                                                                                                        |
| `app/src/hooks.server.ts`                | The session of the request (`event.locals.session`), the Paraglide middleware, the security headers, and at start the check of `Temporal` and the session file.                                                    |
| `app/src/hooks.client.ts`                | Loads the Temporal polyfill before the app starts, in a browser that has no `Temporal`.                                                                                                                            |
| `app/src/env.ts`                         | The environment variables the app reads, with their validation.                                                                                                                                                    |
| `app/src/lib/server/api.ts`              | The single place that configures the client of the API, with its address and the token of the session. Server code imports the operations from it.                                                                 |
| `app/src/lib/server/auth/`               | The OpenID Connect flow with Keycloak, on `openid-client`: the realm, the sign-in and its answer, the sign-out, the check of `returnTo`.                                                                           |
| `app/src/lib/server/session/`            | The session: the SQLite store and its encryption, the session of a request, `getAccessToken` and its renewal, the guards.                                                                                          |
| `app/src/lib/server/response-headers.ts` | The security headers of every answer, and the origin of Keycloak in the content security policy.                                                                                                                   |
| `app/src/lib/server/testing.ts`          | The helpers of the unit tests of the server: a fake request, and the answers of Keycloak for MSW.                                                                                                                  |
| `app/src/lib/session.remote.ts`          | `getSessionUser()`, the only thing the browser learns of a session.                                                                                                                                                |
| `app/src/lib/guest/`                     | What a guest keeps in the browser, in IndexedDB, and its join to the account at sign-in.                                                                                                                           |
| `app/src/lib/forms/`                     | The form layer: the factory `create-app-form.svelte.ts`, the context and the types.                                                                                                                                |
| `app/src/lib/forms/components/`          | The provider, the `<form>` element, the error of the form and the submit button.                                                                                                                                   |
| `app/src/lib/forms/fields/`              | The generic field and the ready-made fields. A form takes them from `createAppForm`.                                                                                                                               |
| `app/src/lib/forms/reference/`           | The reference form, the example every form follows. It is not routed.                                                                                                                                              |
| `app/src/lib/forms/testing/`             | The form that the tests of the layer render, and the test of its types.                                                                                                                                            |
| `app/src/lib/utils/`                     | The functions any part of the app can use, by subject: `options.ts`, `collections.ts`, `text.ts` and `numbers.ts`.                                                                                                 |
| `app/src/lib/components/`                | The components of the app that are not in `@plantaludum/ui`.                                                                                                                                                       |
| `app/messages/`                          | The texts, `en.json` and `fr.json`.                                                                                                                                                                                |
| `app/project.inlang/`                    | The Paraglide project: locales in `settings.json`, strategy and URL patterns in `paraglide.config.ts`.                                                                                                             |
| `app/e2e/`                               | The Playwright tests that need no backend, run against the built app.                                                                                                                                              |
| `app/e2e/session/`                       | The Playwright tests of the session, which need the Keycloak and the API of `api`.                                                                                                                                 |
| `app/src/lib/ui-labels.ts`               | The texts of the components of `@plantaludum/ui`, by locale of the app.                                                                                                                                            |
| `packages/ui/`                           | The component library, `@plantaludum/ui`. See its `README.md`.                                                                                                                                                     |
| `packages/ui/src/lib/theme.css`          | The tokens of the theme and the text utilities.                                                                                                                                                                    |
| `app/src/routes/version/`                | `GET /version`: the commit the running app was built from (`BUILD_COMMIT`). The health check of the image and a deployment read it.                                                                                |
| `app/src/routes/fonts/satoshi/[file]/`   | Serves the two files of Satoshi from `SATOSHI_DIR` when they were downloaded after the build, as in the image.                                                                                                     |
| `scripts/fetch-fonts.ts`                 | Downloads Satoshi, the typeface of the headings, for the app and Storybook, or into the folder it is given.                                                                                                        |
| `Dockerfile`, `.dockerignore`            | The image of the app. See `docs/delivery/image.md`.                                                                                                                                                                |
| `scripts/start-image.sh`                 | The start command of the image: downloads Satoshi when it is missing, then starts the server.                                                                                                                      |
| `scripts/runtime-modules.ts`             | Copies the packages the built server imports at run time, for the image.                                                                                                                                           |
| `scripts/check-commits.sh`               | The commit rule, a copy of the script of `api`. Tested by `scripts/check-commits-test.sh`.                                                                                                                         |
| `scripts/check-contract.sh`              | Compares the copy of the OpenAPI contract with the `api` repository. Tested by `scripts/check-contract-test.sh`.                                                                                                   |
| `scripts/resolve-deployment.sh`          | Checks that a commit can be deployed: `main` holds it and its image is published. Tested by `scripts/resolve-deployment-test.sh`.                                                                                  |
| `.github/workflows/`                     | `ci.yml` verifies every push and publishes the image of a commit of `main`. `deploy.yml`, started by hand, puts a commit into production. `publish-ui.yml` publishes `@plantaludum/ui` from a tag `ui-v<version>`. |
| `.gitleaks.toml`                         | The values the secret scan of `ci.yml` reports by mistake.                                                                                                                                                         |
| `docs/delivery/`                         | How a change is verified, built into an image and deployed.                                                                                                                                                        |
| `packages/api-sdk/`                      | The generated client of the API, `@plantaludum/api-sdk`. See its `README.md`.                                                                                                                                      |
| `packages/config/`                       | The shared ESLint, Prettier and TypeScript configuration, `@plantaludum/config`.                                                                                                                                   |
| `turbo.json`                             | The tasks of the monorepo and what each one depends on.                                                                                                                                                            |

Generated files, never edited by hand:

- Committed: `packages/api-sdk/src/generated/` (written by Orval) and
  `packages/api-sdk/openapi/api-docs.json` (copied from `api` by `sync`).
- Not committed: `app/src/lib/paraglide/` (written by Paraglide), `app/.svelte-kit/`, `app/build/`,
  `packages/ui/dist/`, `storybook-static/` and the files of Satoshi (`npm run fonts:fetch`).

## Rules

- **Read the documentation first.** SvelteKit 3, Vitest 5, Storybook 11, Orval 8 and Paraglide 3
  differ from the versions most examples show. Read the current documentation before you use an
  API: SvelteKit and Svelte through the Svelte MCP server, the others on their sites.
- **SvelteKit 3.** The configuration is in `app/vite.config.ts`. `src/lib` is imported as `#lib`,
  with the file extension (`#lib/server/api.ts`), never as `$lib`. Environment variables are
  declared in `src/env.ts` and imported from `$app/env/private` or `$app/env/public`.
- **The browser never calls the API.** The client of the API is imported only in
  `app/src/lib/server/` and in `*.remote.ts` modules, and server code takes the operations from
  `#lib/server/api.ts`, which sets the address of the API. A lint rule refuses
  `@plantaludum/api-sdk` anywhere else. The schemas and the types of
  `@plantaludum/api-sdk/schemas` are allowed everywhere.
- **Session.** `event.locals.session` is `{ userId, username, roles }` or `null`, filled by
  `app/src/hooks.server.ts` from the cookie and the session file, without a network call. Server
  code reads it there; the browser reads it through `getSessionUser()` of
  `app/src/lib/session.remote.ts`. Never return a token, or the session itself, from a remote
  function or a `load`.
- **The token is attached in one place.** `app/src/lib/server/session/api-headers.ts`, set in
  `app/src/lib/server/api.ts`, adds the token of the session to every request to the API, and
  nothing for a guest. A feature calls an operation and nothing else: never pass an
  `authorization` header, and never call `getAccessToken` of
  `app/src/lib/server/session/access-token.ts` from a feature.
- **Guards.** `requireUser()` and `requireRole(role)` of `app/src/lib/server/session/guards.ts`
  are called in a remote function or in a server `load`, never in a layout: a layout does not run
  for every request of its pages. They decide what the app shows; the API checks the rights again.
- **The sign-in has no language.** The addresses under `/auth/` are excluded from the languages in
  `app/project.inlang/paraglide.config.ts`, because Keycloak returns to exact addresses. Write
  them by hand, never with `localizeHref()`, and give a link to them `data-sveltekit-reload`, as
  `app/src/lib/components/SessionActions.svelte` does: opening one starts a sign-in. The page to
  come back to travels in `returnTo`, checked by `app/src/lib/server/auth/return-to.ts`.
- **Guest data.** What a guest makes is kept in the browser through a store declared with
  `defineGuestStore()` of `app/src/lib/guest/store.ts` and listed in
  `app/src/lib/guest/stores.ts`, never through IndexedDB or `localStorage` directly.
  `app/src/lib/guest/join.ts` sends the records to the account at sign-in, and keeps a record on
  its way to an account away from a guest and from any other account.
- **Content security policy.** The directives are in `app/vite.config.ts`. A page loads its
  scripts, styles and requests from the app only: a new image host is added to `img-src` there,
  by the change that first shows it. `app/e2e/security.spec.ts` fails on a violation.
- **Remote functions.** A page reads data with a remote `query` and writes with a remote `command`.
  They are experimental in SvelteKit 3: keep a remote module thin. It validates its input, calls
  `src/lib/server`, and returns. Before a SvelteKit upgrade, read the changelog for them.
- **Forms.** Build a form as `app/src/lib/forms/reference/ReferenceForm.svelte` does, on the layer of
  `app/src/lib/forms/`. Never use the remote `form` function: there is one way to build a form.
  - `createAppForm({ schema, defaultValues, submit })` creates the form. The Zod schema comes from
    `@plantaludum/api-sdk/schemas` when the form mirrors a body of the API. The form component
    receives its submit function.
  - In a page, the submit function calls a remote `command`, which validates its input again with the
    same schema. It returns a `SubmitResult`: nothing on success, or the errors of the API, in
    `fieldErrors` by field and in `formError` for the whole form, already translated.
  - Give the form to `FormProvider`, which puts it in a context for everything inside: no other
    component takes it as a prop. A new component of the layer reads it with `getFormContext()`.
  - In the provider, `Form` is the `<form>` element. Submit through it only: the provider blocks a
    second submission and clears the previous errors, and `Form` moves the focus to the first field
    in error. `SubmitButton` shows the progress.
  - Place a `FormError` where `formError` has to appear. It is optional, but a form without it must
    show `getFormContext().error` another way: a submission that fails has no other message.
  - Write a field with `form.TextField`, `form.TextareaField`, `form.SelectField`,
    `form.CheckboxField` or `form.SwitchField`. For any other control, use `form.FormField`, and
    spread the attributes it gives on the control. Never import a field in a form: only those of
    `form` check their `name` against the schema.
  - A form never sets an identifier or an ARIA attribute itself: `FormField` ties the label, the
    description and the error to the control.
- **Dates.** Use Temporal, through `@gobrand/tiempo/native`. A lint rule refuses the root entry
  `@gobrand/tiempo`, which bundles the polyfill for every browser. Never use `Date` in product
  logic; it stays at the edges, where a library or a cookie needs it. Code that runs before the
  `init` hook of `hooks.client.ts` must not touch `Temporal`.
- **Texts.** Every text goes through Paraglide (`m.some_key()`), in English and in French, the
  texts read only by a screen reader included. Add a key to both `app/messages/en.json` and
  `fr.json`: a test fails when a key is in one file only. The base language is English.
- **Utilities.** Before you write a helper that transforms data, look in `app/src/lib/utils/`. A helper
  that a second file needs moves there, with its unit test. It stays pure: no component, no call to
  the API, and a text only as an argument. One that depends on the language takes it as its last
  argument, the language of the page by default. Do not wrap what JavaScript already has, such as
  `Object.groupBy`, nor dates, which are the business of tiempo.
- **Links.** Build the address of a page of the app with `localizeHref()` of
  `#lib/paraglide/runtime.js`: it keeps the language of the page. Never write a language prefix by
  hand.
- **Contract of the API.** A change that touches the contract runs
  `npm run sync -w @plantaludum/api-sdk` once the snapshot of `api` is regenerated, and commits the
  copy with the generated code. Never edit the snapshot or the generated code. The `contract` job
  compares the copy with the `staging` branch of `api` on each push (`scripts/check-contract.sh`).
- **Components.** Build the markup with the components of `@plantaludum/ui`, its color tokens
  (`bg-primary`, `text-muted-foreground`, ...) and its text utilities (`text-heading-h1`,
  `text-body-sm`, ...). Never write a raw color or an ad hoc text size in a page. `app` consumes the
  build of the package. See "The Component Library" before you change it.
- **Continuous integration.** `.github/workflows/ci.yml` runs on every push: the commit rule,
  `npm run format:check`, `npm run verify`, `npm run test:e2e` and the contract check. No job runs
  `npm run test:e2e:session`: it stays a local step for a change that touches the session. See
  `docs/delivery/continuous-integration.md`.
- **Commit messages.** `<type>(<scope>): <description>`, without an issue identifier in the
  subject. `scripts/check-commits.sh` says whether the commits of the branch conform.
- **The image is public.** No secret and no file of Satoshi may enter a layer of the image: the
  `Dockerfile` reads neither, and `.dockerignore` lists what the build may read. A new folder
  the build needs is added there.
- **Comments.** Load the `writing-code-comments` skill before you add or edit a code comment.

## The Component Library

- **Figma is the source of the theme.** `theme.css` holds the variables of the Figma file "Web App"
  with their names and their hexadecimal values. Change a value in Figma first. A test fails when a
  text has a contrast under 4.5:1: report the two colors, never lower the threshold.
- **Buttons and form controls follow Figma, the rest stays stock.** A control is 36 px high (32 px
  when small), and shows the focus as shadcn does: the edge
  in `ring`, and a 3 px halo of `ring` at 50 % (`destructive` for a field in error). `tabs`, `menubar`, the trigger
  of `navigation-menu`, the search row of `command`, the rows of the menus (32 px), `spinner` and the
  colors of `sonner` are matched too. Any other component is the shadcn-svelte one, and takes its look from the tokens: when it
  differs from Figma, report it, do not restyle it. An edit is allowed for a text (see the labels) or
  for an accessibility fault.
- **The pointer cursor comes from `theme.css`**, for every native control and interactive role. Do not
  add `cursor-default` to an item.
- **Stories document the component.** Storybook writes one page per component from its stories: give
  `component` to `preview.meta(...)`, so that the page lists its props.
- **Tokens, text utilities and Lucide only.** No raw color. Icons come from
  `@lucide/svelte/icons/<name>`. In a `tv()` that uses a text utility, pass `{ twMerge: false }`:
  otherwise it drops the utility next to a text color.
- **Add a component.** From `packages/ui`, run `npx shadcn-svelte@latest add <name>`, and answer no
  when it asks to overwrite a file. Move each dependency that the component imports to
  `dependencies`. The folder `src/lib/components/ui/<name>/` is its entry point,
  `@plantaludum/ui/<name>`: there is no list to update and no root entry.
- **Never run the CLI again on a component that is there**, nor with `--overwrite`: nearly all of
  them hold an edit. To update one, compare it by hand with the registry.
- **Labels.** A component never holds a text. Add a key to `src/lib/labels/types.ts` and its text to
  `en.ts` and `fr.ts`, and read it with `useLabels()`. A missing key fails `check`. To add a
  language, add a file of the type `Labels` and its entry in `exports`.
- **Stories.** `<name>.stories.svelte`, next to the component, has one story per group of variants
  and one per state that needs an interaction, tested in its `play` function. Every story runs as a
  test in the light and in the dark theme, and an accessibility fault fails it. Do not write a
  `<Story>` inside an `{#each}`: the import fails.
- **Component tests.** `<name>.svelte.test.ts` covers what a story cannot, such as an announcement
  or a change of language. A `*.reduced-motion.svelte.test.ts` runs with reduced motion.
- **Imports.** Inside the package, import with `#lib/...` and the file extension.
- **Published code.** The package is made to be read by others: put nothing secret in it, no token,
  no internal address, and no file of Satoshi, which its licence forbids to redistribute.
- **Publish** only when the user asks: see the README of the package.

## Tests a Change Must Add

| What changes                                   | Test                                                                                 |
| ---------------------------------------------- | ------------------------------------------------------------------------------------ |
| A function, or server code in `src/lib/server` | A unit test next to it, `*.test.ts`. Mock the API with `@plantaludum/api-sdk/mocks`. |
| A component, in `app` or in `packages/ui`      | A component test next to it, `*.svelte.test.ts`. It runs in a real browser.          |
| A component of `packages/ui`                   | Its story too, `*.stories.svelte`. See "The Component Library".                      |
| A scenario of a spec under `specs/web/`        | A Playwright test in `app/e2e/`, named after the scenario.                           |
| A scenario that needs a signed-in user         | The same, in `app/e2e/session/`. It registers its own account with `register()`.     |

A component test finds an element by its role and its accessible name, as a screen reader does. In
`app` as in `packages/ui`, a `*.reduced-motion.svelte.test.ts` runs with reduced motion.

A unit test of the server mocks Keycloak and the API with MSW, and moves the time by spying
`clock.now` of `app/src/lib/server/clock.ts`: server code of the session reads the time there.

One exception to the Playwright rule: a scenario that needs an access token to expire (5 minutes)
or Keycloak to fail has unit tests instead, in `app/src/lib/server/session/access-token.test.ts`,
`api-headers.test.ts` and `app/src/lib/server/auth/sign-out.test.ts`. These are the scenarios of
"Silent renewal of the access token", of "Session kept when the authentication server cannot
answer" and of "Session refused by the authentication server" in `specs/web/user-session`, and
"Authentication server unreachable" of its "Sign-out".

## Commands

Run them from the root of the repository, on Node 26 (`nvm use`).

```bash
npm install                                # dependencies
npx playwright install chromium            # the browser of the tests, once per machine
cp app/.env.example app/.env               # the environment of the app, once per clone
npm run fonts:fetch                        # Satoshi, once per clone; headings are in Open Sans without it
npm run dev                                # the app, http://localhost:5173, and the watch build of ui
npm run verify                             # lint, types, unit and component tests, build
npm run test:e2e                           # builds the app, then runs the Playwright tests that need no backend
npm run test:e2e:session                   # the Playwright tests of the session: needs Keycloak, the API and app/.env
npm run format                             # formats every file
npm run format:check                       # the same check, without changing a file
npm run start -w @plantaludum/app          # the built app, http://localhost:3000
npm run storybook -w @plantaludum/ui       # the components, http://localhost:6006
npm run build-storybook -w @plantaludum/ui # static Storybook
npm run test -w @plantaludum/ui            # the component tests, and the stories in both themes
npm run check:pack -w @plantaludum/ui      # after a build: installs and uses the package alone
npm run generate -w @plantaludum/api-sdk   # the client of the API, from the committed snapshot
npm run sync -w @plantaludum/api-sdk       # copies the snapshot from ../api, then generates
scripts/check-commits.sh                   # the commit rule, on the commits origin/main does not hold
scripts/check-contract.sh                  # the copy of the contract against the api repository
```

One task of one package: `npx turbo run test --filter=@plantaludum/app`.

## Checks Before a Task Is Done

Run the three of them. All must pass:

```bash
npm run format:check
npm run verify
npm run test:e2e
```

The continuous integration runs the same three on the push. It does not run
`npm run test:e2e:session`: for a change that touches the session, the sign-in or the header, run
it too, with the Keycloak and the API of `api` running (see `README.md`).

For a change to a shell script, a workflow or the `Dockerfile`: `shellcheck scripts/*.sh`, the
`*-test.sh` of the script, `actionlint`, and a build of the image (`docs/delivery/image.md`).

Then look at what you changed:

- Open each page you touched in English and in French, and at 320 pixels wide.
- Use the page with the keyboard alone: every link, field and button is reached in reading order,
  with a visible focus.
