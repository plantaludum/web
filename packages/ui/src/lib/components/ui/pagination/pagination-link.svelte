<script lang="ts">
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import { buttonVariants, type ButtonSize } from '#lib/components/ui/button/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';
  let {
    ref = $bindable(null),
    class: className,
    size = 'icon',
    isActive,
    page,
    children,
    ...restProps
  }: PaginationPrimitive.PageProps & {
    size?: ButtonSize;
    isActive: boolean;
  } = $props();

  const text = useLabels();
</script>

{#snippet Fallback()}
  {page.value}
{/snippet}

<PaginationPrimitive.Page
  bind:ref
  {page}
  aria-label={text.labels.page(page.value)}
  aria-current={isActive ? 'page' : undefined}
  data-slot="pagination-link"
  data-active={isActive}
  data-size={size}
  class={cn(buttonVariants({ size, variant: isActive ? 'outline' : 'ghost' }), '', className)}
  {...restProps}
>
  {#if children}
    {@render children?.()}
  {:else}
    {@render Fallback()}
  {/if}
</PaginationPrimitive.Page>
