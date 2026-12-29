<script lang="ts">
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import { cn, type WithElementRef } from '#lib/utils.js';
  import type { HTMLSelectAttributes } from 'svelte/elements';

  type NativeSelectProps = Omit<WithElementRef<HTMLSelectAttributes, HTMLSelectElement>, 'size'> & {
    size?: 'sm' | 'default';
  };

  let {
    ref = $bindable(null),
    value = $bindable(),
    class: className,
    size = 'default',
    children,
    ...restProps
  }: NativeSelectProps = $props();
</script>

<div
  class={cn('group/native-select relative w-fit has-[select:disabled]:opacity-50', className)}
  data-slot="native-select-wrapper"
  data-size={size}
>
  <select
    bind:value
    bind:this={ref}
    data-slot="native-select"
    data-size={size}
    class="border-input bg-background text-foreground focus-visible:border-ring aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/50 text-body-sm disabled:bg-muted focus-visible:ring-ring/50 h-9 w-full min-w-0 appearance-none rounded-lg border py-1 pr-8.5 pl-3 transition-colors select-none focus-visible:ring-3 focus-visible:outline-hidden disabled:pointer-events-none disabled:cursor-not-allowed data-[size=sm]:h-8 data-[size=sm]:rounded-md"
    {...restProps}
  >
    {@render children?.()}
  </select>
  <ChevronDownIcon
    class="text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 select-none"
    aria-hidden
    data-slot="native-select-icon"
  />
</div>
