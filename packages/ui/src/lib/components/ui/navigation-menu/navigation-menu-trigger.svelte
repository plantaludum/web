<script
  lang="ts"
  module
>
  import { tv } from 'tailwind-variants';
  import { cn } from '#lib/utils.js';

  export const navigationMenuTriggerStyle = tv(
    {
      base: 'group/navigation-menu-trigger hover:bg-muted data-open:bg-muted data-popup-open:bg-muted focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden inline-flex h-9 w-max items-center justify-center gap-1 rounded-lg px-2.5 text-label-sm transition-colors disabled:pointer-events-none disabled:opacity-50',
    },
    // Its own merge does not know the text utilities of the theme. cn() does.
    { twMerge: false },
  );
</script>

<script lang="ts">
  import { NavigationMenu as NavigationMenuPrimitive } from 'bits-ui';
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  let {
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: NavigationMenuPrimitive.TriggerProps = $props();
</script>

<NavigationMenuPrimitive.Trigger
  bind:ref
  data-slot="navigation-menu-trigger"
  class={cn(navigationMenuTriggerStyle(), 'group', className)}
  {...restProps}
>
  {@render children?.()}
  <ChevronDownIcon
    class="relative top-px size-3 transition duration-300 group-data-open/navigation-menu-trigger:rotate-180 group-data-popup-open/navigation-menu-trigger:rotate-180"
    aria-hidden="true"
  />
</NavigationMenuPrimitive.Trigger>
