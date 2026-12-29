<script lang="ts">
  import { en } from '../src/lib/labels/en.js';
  import { fr } from '../src/lib/labels/fr.js';
  import { LabelsProvider } from '../src/lib/labels/index.js';
  import type { Snippet } from 'svelte';

  let { theme, locale, children }: { theme: 'light' | 'dark'; locale: 'en' | 'fr'; children: Snippet } = $props();

  const sets = { en, fr };

  // The class goes on the root: the surfaces shown above the page are rendered outside this frame.
  $effect.pre(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = locale;
  });
</script>

<LabelsProvider
  labels={sets[locale]}
  {locale}
>
  <!-- A documentation page has a background of its own, which does not follow the theme. -->
  <div class="bg-background text-foreground p-8">
    {@render children()}
  </div>
</LabelsProvider>
