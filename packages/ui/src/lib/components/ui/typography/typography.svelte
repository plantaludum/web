<script
  lang="ts"
  module
>
  import { tv, type VariantProps } from 'tailwind-variants';

  export const typographyVariants = tv(
    {
      variants: {
        variant: {
          h1: 'text-heading-h1 text-balance',
          h2: 'text-heading-h2 text-balance',
          h3: 'text-heading-h3',
          h4: 'text-heading-h4',
          h5: 'text-heading-h5',
          lead: 'text-body-lg text-muted-foreground',
          p: 'text-body-base',
          large: 'text-label-base',
          small: 'text-label-sm',
          muted: 'text-body-sm text-muted-foreground',
          link: 'text-body-base text-primary underline underline-offset-4',
          blockquote: 'border-s-2 ps-6 text-body-base',
          list: 'ms-6 list-disc text-body-base [&>li]:mt-2',
          'inline-code': 'rounded-sm bg-muted px-1.5 py-0.5 text-code-sm',
          'scientific-name': 'text-scientific-name-base',
        },
      },
      defaultVariants: { variant: 'p' },
    },
    { twMerge: false },
  );

  export type TypographyVariant = NonNullable<VariantProps<typeof typographyVariants>['variant']>;

  const elements: Record<TypographyVariant, string> = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    h5: 'h5',
    lead: 'p',
    p: 'p',
    large: 'p',
    small: 'small',
    muted: 'p',
    link: 'a',
    blockquote: 'blockquote',
    list: 'ul',
    'inline-code': 'code',
    'scientific-name': 'i',
  };
</script>

<script lang="ts">
  import { cn, type WithElementRef } from '#lib/utils.js';
  import type { HTMLAnchorAttributes, HTMLAttributes } from 'svelte/elements';

  let {
    ref = $bindable(null),
    variant = 'p',
    as,
    class: className,
    children,
    ...restProps
  }: WithElementRef<HTMLAttributes<HTMLElement> & Pick<HTMLAnchorAttributes, 'href' | 'target' | 'rel'>> & {
    variant?: TypographyVariant;
    /** The element, when the look and the place in the outline of the page differ. */
    as?: string;
  } = $props();
</script>

<svelte:element
  this={as ?? elements[variant]}
  bind:this={ref}
  data-slot="typography"
  class={cn(typographyVariants({ variant }), className)}
  {...restProps}
>
  {@render children?.()}
</svelte:element>
