<script
  lang="ts"
  module
>
  import { type VariantProps, tv } from 'tailwind-variants';

  export const toggleVariants = tv(
    {
      base: "group/toggle text-foreground hover:bg-muted aria-pressed:bg-secondary data-[state=on]:bg-secondary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/50 inline-flex shrink-0 items-center justify-center gap-1.5 px-2.5 text-label-sm whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      variants: {
        variant: {
          default:
            'aria-invalid:border focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] aria-invalid:focus-visible:shadow-none',
          outline: 'border-input bg-background border',
        },
        size: {
          default: 'h-9 min-w-9 rounded-lg',
          sm: 'h-8 min-w-8 rounded-md',
          lg: 'h-10 min-w-10 rounded-lg',
        },
      },
      defaultVariants: {
        variant: 'default',
        size: 'default',
      },
    },
    // Its own merge does not know the text utilities of the theme. cn() does.
    { twMerge: false },
  );

  export type ToggleVariant = VariantProps<typeof toggleVariants>['variant'];
  export type ToggleSize = VariantProps<typeof toggleVariants>['size'];
  export type ToggleVariants = VariantProps<typeof toggleVariants>;
</script>

<script lang="ts">
  import { Toggle as TogglePrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    pressed = $bindable(false),
    class: className,
    size = 'default',
    variant = 'default',
    ...restProps
  }: TogglePrimitive.RootProps & {
    variant?: ToggleVariant;
    size?: ToggleSize;
  } = $props();
</script>

<TogglePrimitive.Root
  bind:ref
  bind:pressed
  data-slot="toggle"
  class={cn(toggleVariants({ variant, size }), className)}
  {...restProps}
/>
