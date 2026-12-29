<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
</script>

<svelte:head>
  <title>{m.home_title()}</title>
</svelte:head>

<h1 class="text-3xl font-semibold">{m.home_title()}</h1>
<p class="text-muted-foreground">{m.home_tagline()}</p>
