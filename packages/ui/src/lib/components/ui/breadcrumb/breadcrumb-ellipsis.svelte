<script lang="ts">
  import MoreHorizontalIcon from '@lucide/svelte/icons/more-horizontal';
  import { useLabels } from '#lib/labels/context.js';
  import { cn, type WithElementRef, type WithoutChildren } from '#lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: WithoutChildren<WithElementRef<HTMLAttributes<HTMLSpanElement>>> = $props();

  const text = useLabels();
</script>

<span
  bind:this={ref}
  data-slot="breadcrumb-ellipsis"
  class={cn('flex size-5 items-center justify-center [&>svg]:size-4', className)}
  {...restProps}
>
  <MoreHorizontalIcon />
  <span class="sr-only">{text.labels.more}</span>
</span>
