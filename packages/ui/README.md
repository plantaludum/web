# @plantaludum/ui

The component library of Plantaludum: [shadcn-svelte](https://shadcn-svelte.com/) components
(style `nova`, [Lucide](https://lucide.dev/guide/svelte) icons) in the theme of the Figma file
"Web App", for Svelte 5 and Tailwind 4. Light and dark theme, English and French texts.

## Install

The package is on GitHub Packages, which asks for a token even to read.

1. Create a [personal access token (classic)](https://github.com/settings/tokens) with the scope
   `read:packages`. The fine-grained tokens do not work with this registry. In GitHub Actions, use
   the token of the workflow, with `packages: read`.
2. In the project, add an `.npmrc`. It names a variable and holds no token, so it can be committed:

   ```ini
   @plantaludum:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
   ```

3. Set `GITHUB_PACKAGES_TOKEN` in your shell, then install:

   ```bash
   npm install @plantaludum/ui svelte tailwindcss
   ```

Never commit a token.

## Set up

The project needs `@tailwindcss/vite` and `@sveltejs/vite-plugin-svelte`, or SvelteKit. In its
stylesheet, import the theme once, and tell Tailwind to read the classes of the package, with a path
relative to that stylesheet:

```css
@import '@plantaludum/ui/theme.css';
@source '../node_modules/@plantaludum/ui/dist';
```

`theme.css` imports Tailwind itself, so do not import `tailwindcss` again.

## Use

Each component has its own entry point. There is no root entry.

```svelte
<script lang="ts">
  import { Button } from '@plantaludum/ui/button';
  import * as Dialog from '@plantaludum/ui/dialog';
</script>

<Button href="/fr">Accueil</Button>
```

- **Dark theme**: put the class `dark` on `<html>`.
- **Colours**: use the tokens (`bg-card`, `text-muted-foreground`, `border-border`...), never a raw
  colour. Beside those of shadcn-svelte, there are `brand`, `success`, `warning` and `info`, each
  with its `-foreground`.
- **Texts**: use the text utilities: `text-heading-h1` to `h5`, `text-label-base`, `sm`, `xs`,
  `text-body-lg`, `base`, `sm`, `xs`, `text-scientific-name-lg`, `base`, `sm` (in italics) and
  `text-code-sm`, `xs`.
- **Icons**: add `@lucide/svelte` to the project for its own icons.

### Texts of the components

Some components carry a text of their own, such as "Close" or "Next slide". They are in English
unless a provider, set once around the app, gives another language:

```svelte
<script lang="ts">
  import { LabelsProvider } from '@plantaludum/ui/labels';
  import { fr } from '@plantaludum/ui/labels/fr';

  let { children } = $props();
</script>

<LabelsProvider
  labels={fr}
  locale="fr"
>
  {@render children()}
</LabelsProvider>
```

`locale` is also the language of the dates (the calendars, and the order in which a date is typed in a
date picker) and of the sizes of files. For another language, or to change a
text, pass your own object of the type `Labels` of `@plantaludum/ui/labels`.

### Files

`@plantaludum/ui/file-input` gives `FileInput`, a field for one file, and `FileDropzone`, an area for
several files with their list. Both take a chosen or a dropped file, refuse the ones that `accept` or
`maxSize` (in bytes) exclude, and send the accepted ones with the form under `name`. These checks are
a help for the visitor: the server must do them again.

### Satoshi, the typeface of the headings

Open Sans is in the package. Satoshi is not: its licence forbids to redistribute the files. Without
it, headings are shown in Open Sans, at the same size. To have it, download the variable files from
[Fontshare](https://www.fontshare.com/fonts/satoshi), keep them out of git, serve them from your own
site, and declare them:

```css
@font-face {
  font-family: 'Satoshi Variable';
  src: url('/fonts/satoshi/Satoshi-Variable.woff2') format('woff2');
  font-weight: 300 900;
  font-display: swap;
}
```

## Work on the library

The rules are in the [AGENTS.md](https://github.com/plantaludum/web/blob/main/AGENTS.md) of the
repository. Run the commands from its root:

```bash
npm run storybook -w @plantaludum/ui         # the components, http://localhost:6006
npm run test -w @plantaludum/ui              # the component tests, and the stories in both themes
npm run build -w @plantaludum/ui             # the package, in dist/
npm run check:pack -w @plantaludum/ui        # after a build: installs the package alone, and uses it
npm run build-storybook -w @plantaludum/ui   # static Storybook, in storybook-static/
```

Storybook has one documentation page per component, with its props and its stories.

The current versions of the tools differ from what the design of the library expected:

- `shadcn-svelte add` has no `combobox`, `date-picker`, `file-input` or `typography` component: they
  are written here.
- The stories run as tests with `storybookTest` of `@storybook/addon-vitest`, in `vite.config.ts`.
  There is no separate test command.
- `svelte-package` writes `dist/src` and `dist/types`, which is where `exports` points.

## Publish a version

1. Set the version in `package.json`, and say in `CHANGELOG.md` what changes for a consumer. While
   the major is 0, a breaking change raises the minor.
2. Merge, then push the tag `ui-v<version>` on that commit. The workflow `publish-ui.yml` checks,
   tests and publishes the package. It refuses a tag that does not match the version.

## Licence

[Apache 2.0](LICENSE). Satoshi is not covered by it and is not in the package.
