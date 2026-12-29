# @plantaludum/ui

The component library of the Plantaludum web app: [shadcn-svelte](https://shadcn-svelte.com/)
components (style `nova`, base colour `olive`, lucide icons), Tailwind 4 and Storybook.

It is a wired skeleton. It holds one stock component, `button`, which proves the build, the story
and the use by `app`. **The theme is not set yet**: `src/lib/styles.css` holds the default tokens
of shadcn-svelte. The theme and the components of the product come from the Figma file "Web App",
in their own change.

| Path                     | Role                                                                        |
| ------------------------ | --------------------------------------------------------------------------- |
| `src/lib/index.ts`       | What the package exports. A component that is not exported here is private. |
| `src/lib/styles.css`     | The exported stylesheet: Tailwind, the tokens and the font.                 |
| `src/lib/components/ui/` | The shadcn-svelte components, each with its story and its component test.   |
| `components.json`        | The configuration of the shadcn-svelte CLI.                                 |
| `.storybook/`            | The configuration of Storybook.                                             |
| `dist/`                  | The build, written by `svelte-package`. Never edited, never committed.      |

## Commands

Run them from the root of `web`.

```bash
npm run build -w @plantaludum/ui             # the package, in dist/
npm run storybook -w @plantaludum/ui         # the components, http://localhost:6006
npm run build-storybook -w @plantaludum/ui   # static Storybook, in storybook-static/
npm run test -w @plantaludum/ui              # the component tests, in a real browser
```

The component tests need the browser of Playwright, once per machine:
`npx playwright install chromium`.

## Using the package

`app` consumes the build, not the sources: `exports` points to `dist/`. `npm run dev` at the root
rebuilds the package on every change.

```svelte
<script lang="ts">
  import { Button } from '@plantaludum/ui';
</script>

<Button href="/fr">Accueil</Button>
```

The consumer imports the stylesheet once, and tells Tailwind to read the classes of the package,
with a path relative to its own stylesheet. `app/src/app.css` does it:

```css
@import '@plantaludum/ui/styles.css';
@source '../../node_modules/@plantaludum/ui/dist';
```

## Adding a component

1. From `packages/ui`, run the CLI: `npx shadcn-svelte@latest add <name>`. It writes the component
   in `src/lib/components/ui/<name>/` and adds its dependencies to `package.json`. Move a
   dependency that the component imports from `devDependencies` to `dependencies`: the consumer of
   the build needs it.
2. Export the component from `src/lib/index.ts`.
3. Add its story, `<name>.stories.svelte`, with one story per state.
4. Add its component test, `<name>.svelte.test.ts`.

Inside the package, import with `#lib/...` and the file extension (`#lib/utils.js`). It is the
alias of `imports` in `package.json`, which `svelte-package` rewrites to a relative path.
