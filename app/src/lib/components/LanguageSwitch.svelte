<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { getLocale, locales, localizeHref, setLocale, type Locale } from '#lib/paraglide/runtime.js';

  let { pathname }: { pathname: string } = $props();

  // Each language is named in that language, whatever the language of the page.
  const names: Record<Locale, string> = { en: 'English', fr: 'Français' };

  const others = $derived(locales.filter((locale) => locale !== getLocale()));
</script>

<nav aria-label={m.language_switch_label()}>
  {#each others as locale (locale)}
    <!--
      setLocale() writes the cookie that remembers the choice, then loads the localized address as
      a new document, which keeps the address, the rendered HTML and the runtime locale in step.
      The href serves a browser without JavaScript, and a link opened in a new tab.
    -->
    <a
      href={localizeHref(pathname, { locale })}
      hreflang={locale}
      lang={locale}
      data-sveltekit-reload
      onclick={(event) => {
        event.preventDefault();
        setLocale(locale);
      }}
      class="focus-visible:ring-ring/50 rounded-sm underline underline-offset-4 outline-none focus-visible:ring-3"
    >
      {names[locale]}
    </a>
  {/each}
</nav>
