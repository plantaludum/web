<script lang="ts">
  import { Menubar as MenubarPrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.js';

  let { ref = $bindable(null), class: className, ...restProps }: MenubarPrimitive.TriggerProps = $props();
</script>

<MenubarPrimitive.Trigger
  bind:ref
  data-slot="menubar-trigger"
  class={cn(
    'hover:bg-muted aria-expanded:bg-muted text-label-sm focus-visible:ring-ring/50 flex h-7 items-center rounded-sm px-2 select-none focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] focus-visible:ring-3 focus-visible:outline-hidden',
    className,
  )}
  {...restProps}
/>
