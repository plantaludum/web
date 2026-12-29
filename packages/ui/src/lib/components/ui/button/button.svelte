<script
  lang="ts"
  module
>
  import { type VariantProps, tv } from 'tailwind-variants';
  import { cn, type WithElementRef } from '#lib/utils.js';
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

  /*
   * Drawn from the Figma sets "Button" and "Button Icon", the only component that is not stock.
   * The bottom border is part of the height. While the button is pressed it moves to the top, where
   * it is transparent: the box keeps its size, and its content goes down with the visible part.
   */
  export const buttonVariants = tv(
    {
      base: "group/button inline-flex shrink-0 items-center justify-center rounded-lg border-0 border-transparent bg-clip-padding whitespace-nowrap transition-colors select-none focus-visible:shadow-[inset_0_0_0_1px_var(--ring)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-hidden aria-invalid:focus-visible:ring-destructive/50 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      variants: {
        variant: {
          default:
            'border-b-primary-border bg-primary text-primary-foreground hover:bg-primary/80 active:bg-primary/80',
          outline:
            'border-b-border bg-background text-foreground shadow-[inset_0_0_0_1px_var(--border)] hover:bg-muted active:bg-muted aria-expanded:bg-muted focus-visible:border-b-ring',
          secondary:
            'border-b-secondary-border focus-visible:border-b-ring bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] active:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]',
          ghost: 'text-foreground hover:bg-muted active:bg-muted active:pt-0.5 aria-expanded:bg-muted',
          destructive:
            'border-b-destructive-border focus-visible:border-b-ring bg-destructive/10 text-destructive hover:bg-destructive/20 active:bg-destructive/20',
          link: 'text-primary decoration-[1.5px] underline-offset-4 hover:underline active:underline',
        },
        size: {
          default: 'h-9 gap-2 px-4 text-label-sm',
          xs: "h-6 gap-1 rounded-md px-2 text-label-xs in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
          sm: 'h-8 gap-1.5 rounded-md px-3 text-label-sm in-data-[slot=button-group]:rounded-lg',
          lg: "h-10 gap-2 px-6 text-label-base [&_svg:not([class*='size-'])]:size-5",
          icon: 'size-9',
          'icon-xs': "size-6 rounded-md in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
          'icon-sm': 'size-8 rounded-md in-data-[slot=button-group]:rounded-lg',
          'icon-lg': "size-10 [&_svg:not([class*='size-'])]:size-5",
        },
      },
      compoundVariants: [
        {
          variant: ['default', 'outline', 'secondary', 'destructive'],
          class: 'border-b-2 active:border-t-2 active:border-b-0 aria-invalid:border-b-0',
        },
        {
          variant: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'],
          class: 'aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)]',
        },
      ],
      defaultVariants: {
        variant: 'default',
        size: 'default',
      },
    },
    // Its own merge does not know the text utilities of the theme. cn() does.
    { twMerge: false },
  );

  export type ButtonVariant = VariantProps<typeof buttonVariants>['variant'];
  export type ButtonSize = VariantProps<typeof buttonVariants>['size'];

  export type ButtonProps = WithElementRef<HTMLButtonAttributes> &
    WithElementRef<HTMLAnchorAttributes> & {
      variant?: ButtonVariant;
      size?: ButtonSize;
    };
</script>

<script lang="ts">
  let {
    class: className,
    variant = 'default',
    size = 'default',
    ref = $bindable(null),
    href = undefined,
    type = 'button',
    disabled,
    children,
    ...restProps
  }: ButtonProps = $props();
</script>

{#if href}
  <a
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    href={disabled ? undefined : href}
    aria-disabled={disabled}
    role={disabled ? 'link' : undefined}
    tabindex={disabled ? -1 : undefined}
    {...restProps}
  >
    {@render children?.()}
  </a>
{:else}
  <button
    bind:this={ref}
    data-slot="button"
    class={cn(buttonVariants({ variant, size }), className)}
    {type}
    {disabled}
    {...restProps}
  >
    {@render children?.()}
  </button>
{/if}
