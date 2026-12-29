<script
  lang="ts"
  module
>
  import { tv, type VariantProps } from 'tailwind-variants';

  export const tabsListVariants = tv({
    base: 'rounded-lg p-[3px] group-data-horizontal/tabs:h-9 data-[variant=line]:rounded-none group/tabs-list relative inline-flex w-fit items-center justify-center text-muted-foreground group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col',
    variants: {
      variant: {
        default: 'bg-muted',
        line: 'gap-1 bg-transparent',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  });

  export type TabsListVariant = VariantProps<typeof tabsListVariants>['variant'];
</script>

<script lang="ts">
  import { Tabs as TabsPrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    variant = 'default',
    class: className,
    children,
    ...restProps
  }: TabsPrimitive.ListProps & {
    variant?: TabsListVariant;
  } = $props();

  const THICKNESS = 2;

  /** The line of the `line` variant: one element, which moves from the previous tab to the active one. */
  let line = $state<{ x: number; y: number; width: number; height: number }>();

  $effect(() => {
    const list = ref;
    if (!list || variant !== 'line') return;

    const place = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
      if (!tab) {
        line = undefined;
        return;
      }
      const { offsetLeft: x, offsetTop: y, offsetWidth: width, offsetHeight: height } = tab;
      line =
        list.dataset.orientation === 'vertical'
          ? { x: x + width - THICKNESS, y, width: THICKNESS, height }
          : { x, y: y + height - THICKNESS, width, height: THICKNESS };
    };

    const sizes = new ResizeObserver(place);
    const watch = () => {
      sizes.disconnect();
      for (const tab of list.querySelectorAll('[role="tab"]')) sizes.observe(tab);
      place();
    };
    const changes = new MutationObserver(watch);
    changes.observe(list, { subtree: true, childList: true, attributeFilter: ['data-state', 'data-orientation'] });
    watch();

    return () => {
      sizes.disconnect();
      changes.disconnect();
      line = undefined;
    };
  });
</script>

<TabsPrimitive.List
  bind:ref
  data-slot="tabs-list"
  data-variant={variant}
  class={cn(tabsListVariants({ variant }), className)}
  {...restProps}
>
  {@render children?.()}
  {#if line}
    <span
      aria-hidden="true"
      data-slot="tabs-line"
      class="bg-foreground pointer-events-none absolute top-0 left-0 transition-[translate,width,height] duration-250 ease-out"
      style:width="{line.width}px"
      style:height="{line.height}px"
      style:translate="{line.x}px {line.y}px"
    ></span>
  {/if}
</TabsPrimitive.List>
