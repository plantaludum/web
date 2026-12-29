# Project Guidelines

## Purpose

This repository is the web app of Plantaludum: the app for players on a computer, for botanists
who enter information about species, and for administrators and moderators. It is an npm
workspaces monorepo run by Turborepo, on Node 26: a SvelteKit 3 app (Svelte 5, TypeScript, a Node
server), a component library, the generated client of the API and the shared configuration.

It holds the foundations and the component library: the app starts, serves a placeholder home page
in English and in French, in the theme of the product, and one command checks everything. It has no
session, no control of the theme and no screen of the product yet.

## Specs and Changes

Specs and changes live in the `plantaludum` OpenSpec store, the `specs` repository cloned next to
this one. `openspec/config.yaml` points to it, so `openspec` commands run from here use it.

- The specs of the web app are in `openspec/specs/web/` of the `specs` repository. The rules that
  every client follows, and the contract of the API, are in `openspec/specs/<capability>/`. Read
  both before working on a capability. `openspec/specs/mobile/` is not normative for the web app.
- Start a feature from its Linear issue with the `openspec-propose` skill.
- Specs describe the current behavior. When the code and a spec disagree, reconcile them
  explicitly.
- The decisions already taken for the session, the UI library and the delivery are in the design of
  the change `web-app-foundations` of the `specs` repository.

## Source Map

| Path                            | Role                                                                                                              |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `app/`                          | The SvelteKit app, `@plantaludum/app`.                                                                            |
| `app/vite.config.ts`            | The configuration of SvelteKit (SvelteKit 3 has no `svelte.config.js`), of Vite and of Vitest.                    |
| `app/src/routes/`               | The pages. Written once, without a language segment: `src/hooks.ts` removes the prefix before routing.            |
| `app/src/routes/+layout.svelte` | The layout of every page: language control, alternate links, footer.                                              |
| `app/src/routes/+error.svelte`  | The "page not found" page, and the page of any other error.                                                       |
| `app/src/hooks.server.ts`       | The Paraglide middleware (language of the request, redirect, `lang` of the document) and the check of `Temporal`. |
| `app/src/hooks.client.ts`       | Loads the Temporal polyfill before the app starts, in a browser that has no `Temporal`.                           |
| `app/src/env.ts`                | The environment variables the app reads, with their validation.                                                   |
| `app/src/lib/server/api.ts`     | The single place that configures the client of the API. Server code imports the operations from it.               |
| `app/src/lib/forms/`            | The reference form: the shape every form follows. It is not routed.                                               |
| `app/src/lib/components/`       | The components of the app that are not in `@plantaludum/ui`.                                                      |
| `app/messages/`                 | The texts, `en.json` and `fr.json`.                                                                               |
| `app/project.inlang/`           | The Paraglide project: locales in `settings.json`, strategy and URL patterns in `paraglide.config.ts`.            |
| `app/e2e/`                      | The Playwright tests, run against the built app.                                                                  |
| `app/src/lib/ui-labels.ts`      | The texts of the components of `@plantaludum/ui`, by locale of the app.                                           |
| `packages/ui/`                  | The component library, `@plantaludum/ui`. See its `README.md`.                                                    |
| `packages/ui/src/lib/theme.css` | The tokens of the theme and the text utilities.                                                                   |
| `scripts/fetch-fonts.ts`        | Downloads Satoshi, the typeface of the headings, for the app and Storybook.                                       |
| `.github/workflows/`            | `publish-ui.yml` publishes `@plantaludum/ui` from a tag `ui-v<version>`.                                          |
| `packages/api-sdk/`             | The generated client of the API, `@plantaludum/api-sdk`. See its `README.md`.                                     |
| `packages/config/`              | The shared ESLint, Prettier and TypeScript configuration, `@plantaludum/config`.                                  |
| `turbo.json`                    | The tasks of the monorepo and what each one depends on.                                                           |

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
- **Remote functions.** A page reads data with a remote `query` and writes with a remote `command`.
  They are experimental in SvelteKit 3: keep a remote module thin. It validates its input, calls
  `src/lib/server`, and returns. Before a SvelteKit upgrade, read the changelog for them.
- **Forms.** Build a form as `app/src/lib/forms/ReferenceForm.svelte` does: TanStack Form holds
  the state, a Zod schema validates in the browser, taken from `@plantaludum/api-sdk/schemas` when
  the form mirrors a body of the API. The form receives its submit function. In a page, that
  function calls a remote `command`, which validates its input again with the same schema and
  returns the errors of the API by field. Each error is tied to its field with `aria-invalid` and
  `aria-describedby`. Never use the remote `form` function: there is one way to build a form.
- **Dates.** Use Temporal, through `@gobrand/tiempo/native`. A lint rule refuses the root entry
  `@gobrand/tiempo`, which bundles the polyfill for every browser. Never use `Date` in product
  logic; it stays at the edges, where a library or a cookie needs it. Code that runs before the
  `init` hook of `hooks.client.ts` must not touch `Temporal`.
- **Texts.** Every text goes through Paraglide (`m.some_key()`), in English and in French, the
  texts read only by a screen reader included. Add a key to both `app/messages/en.json` and
  `fr.json`: a test fails when a key is in one file only. The base language is English.
- **Links.** Build the address of a page of the app with `localizeHref()` of
  `#lib/paraglide/runtime.js`: it keeps the language of the page. Never write a language prefix by
  hand.
- **Contract of the API.** A change that touches the contract runs
  `npm run sync -w @plantaludum/api-sdk` once the snapshot of `api` is regenerated, and commits the
  copy with the generated code. Never edit the snapshot or the generated code. Nothing checks yet
  that the copy matches `api`.
- **Components.** Build the markup with the components of `@plantaludum/ui`, its color tokens
  (`bg-primary`, `text-muted-foreground`, ...) and its text utilities (`text-heading-h1`,
  `text-body-sm`, ...). Never write a raw color or an ad hoc text size in a page. `app` consumes the
  build of the package. See "The Component Library" before you change it.
- **No continuous integration yet.** Nothing runs the checks on a push: `npm run verify` and
  `npm run test:e2e` are the gate. The only workflow publishes the library.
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

A component test finds an element by its role and its accessible name, as a screen reader does.

## Commands

Run them from the root of the repository, on Node 26 (`nvm use`).

```bash
npm install                                # dependencies
npx playwright install chromium            # the browser of the tests, once per machine
cp app/.env.example app/.env               # the environment of the app, once per clone
npm run fonts:fetch                        # Satoshi, once per clone; headings are in Open Sans without it
npm run dev                                # the app, http://localhost:5173, and the watch build of ui
npm run verify                             # lint, types, unit and component tests, build
npm run test:e2e                           # builds the app, then runs the Playwright tests
npm run format                             # formats every file
npm run format:check                       # the same check, without changing a file
npm run start -w @plantaludum/app          # the built app, http://localhost:3000
npm run storybook -w @plantaludum/ui       # the components, http://localhost:6006
npm run build-storybook -w @plantaludum/ui # static Storybook
npm run test -w @plantaludum/ui            # the component tests, and the stories in both themes
npm run check:pack -w @plantaludum/ui      # after a build: installs and uses the package alone
npm run generate -w @plantaludum/api-sdk   # the client of the API, from the committed snapshot
npm run sync -w @plantaludum/api-sdk       # copies the snapshot from ../api, then generates
```

One task of one package: `npx turbo run test --filter=@plantaludum/app`.

## Checks Before a Task Is Done

Run the three of them. All must pass:

```bash
npm run format:check
npm run verify
npm run test:e2e
```

Then look at what you changed:

- Open each page you touched in English and in French, and at 320 pixels wide.
- Use the page with the keyboard alone: every link, field and button is reached in reading order,
  with a visible focus.
