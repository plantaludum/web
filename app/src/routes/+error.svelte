<script lang="ts">
  import { page } from '$app/state';
  import { m } from '#lib/paraglide/messages.js';
  import { localizeHref } from '#lib/paraglide/runtime.js';
  import { Button } from '@plantaludum/ui';

  const notFound = $derived(page.status === 404);
  const title = $derived(notFound ? m.not_found_title() : m.error_title());
</script>

<svelte:head>
  <title>{title}</title>
</svelte:head>

<h1 class="text-3xl font-semibold">{title}</h1>
<p class="text-muted-foreground">{notFound ? m.not_found_message() : m.error_message()}</p>
<Button href={localizeHref('/')}>{m.back_to_home()}</Button>
