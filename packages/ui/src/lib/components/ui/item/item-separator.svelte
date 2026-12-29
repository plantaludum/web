<script lang="ts">
  import { Separator } from '#lib/components/ui/separator/index.js';
  import { cn } from '#lib/utils.js';
  import type { ComponentProps } from 'svelte';

  let { ref = $bindable(null), class: className, ...restProps }: ComponentProps<typeof Separator> = $props();
</script>

<!-- A list may hold items only: the line is not announced. -->
<Separator
  bind:ref
  decorative
  data-slot="item-separator"
  orientation="horizontal"
  class={cn('my-2', className)}
  {...restProps}
/>
