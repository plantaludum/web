<script lang="ts">
  import { Drawer as DrawerPrimitive } from 'vaul-svelte';

  let {
    shouldScaleBackground = true,
    open = $bindable(false),
    activeSnapPoint = $bindable(null),
    // `vaul-svelte` leaves the focus on the page behind by default.
    autoFocus = true,
    ...restProps
  }: DrawerPrimitive.RootProps = $props();
</script>

<DrawerPrimitive.Root
  {shouldScaleBackground}
  {autoFocus}
  bind:open
  bind:activeSnapPoint
  {...restProps}
/>
