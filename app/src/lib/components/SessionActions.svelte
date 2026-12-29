<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { Button } from '@plantaludum/ui/button';

  let { user, returnTo }: { user: { username: string } | null; returnTo: string } = $props();

  const query = $derived(`returnTo=${encodeURIComponent(returnTo)}`);
</script>

<!--
  The addresses of the sign-in have no language and no page: they are written by hand, and each
  one loads a new document. With `data-sveltekit-reload`, SvelteKit neither routes a link in the
  browser nor loads it when the pointer passes over it, and loading one starts a sign-in.
-->
<nav
  aria-label={m.session_actions_label()}
  class="flex flex-wrap items-center gap-2"
>
  {#if user}
    <p class="text-body-sm">
      <span class="sr-only">{m.session_signed_in_as()}</span>
      <span class="text-label-sm break-all">{user.username}</span>
    </p>
    <form
      method="POST"
      action="/auth/sign-out"
      data-sveltekit-reload
    >
      <input
        type="hidden"
        name="returnTo"
        value={returnTo}
      />
      <Button
        type="submit"
        variant="outline"
      >
        {m.session_sign_out()}
      </Button>
    </form>
  {:else}
    <Button
      href="/auth/sign-in?{query}"
      variant="outline"
      data-sveltekit-reload
    >
      {m.session_sign_in()}
    </Button>
    <Button
      href="/auth/sign-up?{query}"
      data-sveltekit-reload
    >
      {m.session_sign_up()}
    </Button>
  {/if}
</nav>
