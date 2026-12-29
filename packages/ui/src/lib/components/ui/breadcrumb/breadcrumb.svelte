<script lang="ts">
  import { useLabels } from '#lib/labels/context.js';
  import type { WithElementRef } from '#lib/utils.js';
  import { cn } from '#lib/utils.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLElement>> = $props();

  const text = useLabels();
</script>

<nav
  bind:this={ref}
  data-slot="breadcrumb"
  aria-label={text.labels.breadcrumb}
  class={cn(className)}
  {...restProps}
>
  {@render children?.()}
</nav>
