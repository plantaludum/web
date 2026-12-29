<script lang="ts">
  import { useLabels } from '#lib/labels/context.js';
  import { cn, type WithElementRef } from '#lib/utils.js';
  import { getEmblaContext } from './context.js';
  import type { HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();

  const text = useLabels();

  const emblaCtx = getEmblaContext('<Carousel.Item/>');
</script>

<div
  bind:this={ref}
  data-slot="carousel-item"
  role="group"
  aria-roledescription={text.labels.slide}
  class={cn('min-w-0 shrink-0 grow-0 basis-full', emblaCtx.orientation === 'horizontal' ? 'ps-4' : 'pt-4', className)}
  data-embla-slide=""
  {...restProps}
>
  {@render children?.()}
</div>
