<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { Button, type ButtonProps } from '@plantaludum/ui/button';
  import { Spinner } from '@plantaludum/ui/spinner';
  import type { Snippet } from 'svelte';
  import { getFormContext } from '../form-context.ts';

  let {
    children: label,
    ...restProps
  }: Pick<ButtonProps, 'variant' | 'size' | 'class'> & {
    children: Snippet;
  } = $props();

  const context = getFormContext();
</script>

<context.form.Subscribe selector={(state) => state.isSubmitting}>
  {#snippet children(isSubmitting)}
    <!-- Never `disabled`: the button would lose the focus. `FormProvider` ignores a second submission. -->
    <Button
      {...restProps}
      type="submit"
      aria-disabled={isSubmitting}
      aria-busy={isSubmitting}
    >
      {#if isSubmitting}
        <Spinner aria-hidden="true" />
      {/if}
      {@render label()}
    </Button>
    <!-- Always there, and outside the button: a screen reader announces only a change of a region it knows. -->
    <span
      role="status"
      class="sr-only"
    >
      {isSubmitting ? m.form_submitting() : ''}
    </span>
  {/snippet}
</context.form.Subscribe>
