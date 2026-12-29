<script lang="ts">
  import { Switch as SwitchPrimitive } from 'bits-ui';
  import { cn, type WithoutChildrenOrChild } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    checked = $bindable(false),
    size = 'default',
    ...restProps
  }: WithoutChildrenOrChild<SwitchPrimitive.RootProps> & {
    size?: 'sm' | 'default';
  } = $props();
</script>

<SwitchPrimitive.Root
  bind:ref
  bind:checked
  data-slot="switch"
  data-size={size}
  class={cn(
    'group/switch peer data-checked:bg-primary data-unchecked:bg-input focus-visible:border-ring aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/50 focus-visible:ring-ring/50 relative inline-flex shrink-0 items-center rounded-full border border-transparent p-px transition-colors after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-3 focus-visible:outline-hidden in-[[data-slot=field-label]:has(>[data-slot=field])]:ring-0! in-[[data-slot=field-label]:has(>[data-slot=field])]:not-aria-invalid:border-transparent! data-disabled:cursor-not-allowed data-disabled:opacity-50 data-[size=default]:h-4.5 data-[size=default]:w-8 data-[size=sm]:h-3.5 data-[size=sm]:w-6',
    className,
  )}
  {...restProps}
>
  <SwitchPrimitive.Thumb
    data-slot="switch-thumb"
    class={cn(
      'bg-background data-checked:bg-primary-foreground pointer-events-none block rounded-full transition-transform group-data-[size=default]/switch:size-3.5 group-data-[size=sm]/switch:size-2.5 data-checked:translate-x-full data-unchecked:translate-x-0',
      'rtl:data-checked:-translate-x-full',
    )}
  />
</SwitchPrimitive.Root>
