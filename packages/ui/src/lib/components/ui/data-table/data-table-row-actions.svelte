<script lang="ts">
  import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
  import { Button } from '#lib/components/ui/button/index.js';
  import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import type { Snippet } from 'svelte';

  let {
    children,
    'aria-label': ariaLabel,
  }: {
    /** The items of the menu, from `dropdown-menu`. */
    children: Snippet;
    'aria-label'?: string;
  } = $props();

  const text = useLabels();
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button
        {...props}
        variant="ghost"
        size="icon-sm"
        aria-label={ariaLabel ?? text.labels.rowActions}
      >
        <EllipsisIcon />
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content
    align="end"
    class="w-auto"
  >
    {@render children()}
  </DropdownMenu.Content>
</DropdownMenu.Root>
