<script lang="ts">
  import { setLabels } from './context.js';
  import type { Labels } from './types.js';
  import type { Snippet } from 'svelte';

  let { labels, locale, children }: { labels: Labels; locale: string; children: Snippet } = $props();

  setLabels({
    get labels() {
      return labels;
    },
    get locale() {
      return locale;
    },
  });
</script>

{@render children()}
