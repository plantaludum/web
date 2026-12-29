<script lang="ts">
  import { page } from '$app/state';
  import LanguageSwitch from '#lib/components/LanguageSwitch.svelte';
  import { m } from '#lib/paraglide/messages.js';
  import { locales, localizeHref } from '#lib/paraglide/runtime.js';
  import { today } from '@gobrand/tiempo/native';
  import '../app.css';

  let { children } = $props();

  // UTC, so that the server and the browser render the same year whatever their time zones.
  const year = today('UTC').year;
</script>

<svelte:head>
  {#each locales as locale (locale)}
    <link
      rel="alternate"
      hreflang={locale}
      href={new URL(localizeHref(page.url.pathname, { locale }), page.url.origin).href}
    />
  {/each}
</svelte:head>

<div class="flex min-h-dvh flex-col">
  <header class="flex items-center justify-between gap-4 p-4">
    <a
      href={localizeHref('/')}
      class="font-medium"
    >
      {m.app_name()}
    </a>
    <LanguageSwitch pathname={page.url.pathname} />
  </header>

  <main class="flex flex-1 flex-col items-center justify-center gap-4 p-4 text-center">
    {@render children()}
  </main>

  <footer class="text-muted-foreground p-4 text-center text-sm">
    {m.footer_copyright({ year })}
  </footer>
</div>
