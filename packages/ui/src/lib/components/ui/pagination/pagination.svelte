<script lang="ts">
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    count = 0,
    perPage = 10,
    page = $bindable(1),
    siblingCount = 1,
    ...restProps
  }: PaginationPrimitive.RootProps = $props();

  const text = useLabels();
</script>

<PaginationPrimitive.Root
  bind:ref
  bind:page
  role="navigation"
  aria-label={text.labels.pagination}
  data-slot="pagination"
  {count}
  {perPage}
  {siblingCount}
  class={cn('mx-auto flex w-full justify-center', className)}
  {...restProps}
/>
