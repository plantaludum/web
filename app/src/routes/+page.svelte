<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
</script>

<svelte:head>
  <title>{m.home_title()}</title>
</svelte:head>

<h1 class="text-heading-h1">{m.home_title()}</h1>
<p class="text-body-base text-muted-foreground">{m.home_tagline()}</p>
