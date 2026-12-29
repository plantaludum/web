<script lang="ts">
  import { Slider as SliderPrimitive } from 'bits-ui';
  import { cn, type WithoutChildrenOrChild } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    value = $bindable(),
    orientation = 'horizontal',
    class: className,
    thumbLabel,
    ...restProps
  }: WithoutChildrenOrChild<SliderPrimitive.RootProps> & {
    /** The name of the thumb, or of each thumb of a range: a screen reader announces the thumbs only. */
    thumbLabel: string | string[];
  } = $props();
</script>

<!--
Discriminated Unions + Destructing (required for bindable) do not
get along, so we shut typescript up by casting `value` to `never`.
-->
<SliderPrimitive.Root
  bind:ref
  bind:value={value as never}
  data-slot="slider"
  {orientation}
  class={cn(
    'relative flex w-full cursor-pointer touch-none items-center select-none data-disabled:cursor-not-allowed data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col',
    className,
  )}
  {...restProps}
>
  {#snippet children({ thumbItems })}
    <span
      data-slot="slider-track"
      data-orientation={orientation}
      class={cn(
        'bg-border relative grow overflow-hidden rounded-full data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1',
      )}
    >
      <SliderPrimitive.Range
        data-slot="slider-range"
        class={cn('bg-primary absolute select-none data-horizontal:h-full data-vertical:w-full')}
      />
    </span>
    {#each thumbItems as thumb (thumb.index)}
      <SliderPrimitive.Thumb
        data-slot="slider-thumb"
        index={thumb.index}
        aria-label={Array.isArray(thumbLabel) ? thumbLabel[thumb.index] : thumbLabel}
        class="border-primary bg-background ring-ring/30 focus-visible:ring-ring/50 relative block size-4 shrink-0 rounded-full border-2 transition-shadow select-none after:absolute after:-inset-2 hover:ring-4 focus-visible:ring-3 focus-visible:outline-hidden disabled:pointer-events-none"
      />
    {/each}
  {/snippet}
</SliderPrimitive.Root>
