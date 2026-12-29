<script lang="ts">
  import { page } from '$app/state';
  import LanguageSwitch from '#lib/components/LanguageSwitch.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { getLocale, locales, localizeHref } from '#lib/paraglide/runtime.js';
  import { uiLabels } from '#lib/ui-labels.ts';
  import { today } from '@gobrand/tiempo/native';
  import { LabelsProvider } from '@plantaludum/ui/labels';
  import '../app.css';

  let { children } = $props();

  // UTC, so that the server and the browser render the same year whatever their time zones.
  const year = today('UTC').year;

  // The page is loaded again when the language changes, so the locale is read once.
  const locale = getLocale();
</script>

<svelte:head>
  {#each locales as language (language)}
    <link
      rel="alternate"
      hreflang={language}
      href={new URL(localizeHref(page.url.pathname, { locale: language }), page.url.origin).href}
    />
  {/each}
</svelte:head>

<LabelsProvider
  labels={uiLabels[locale]}
  {locale}
>
  <div class="flex min-h-dvh flex-col">
    <header class="flex items-center justify-between gap-4 p-4">
      <a
        href={localizeHref('/')}
        class="text-label-base"
      >
        {m.app_name()}
      </a>
      <LanguageSwitch pathname={page.url.pathname} />
    </header>

    <main class="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
      {@render children()}
    </main>

    <footer class="text-body-sm text-muted-foreground p-4 text-center">
      {m.footer_copyright({ year })}
    </footer>
  </div>
</LabelsProvider>
