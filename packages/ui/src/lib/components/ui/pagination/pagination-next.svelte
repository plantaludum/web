<script lang="ts">
  import { Pagination as PaginationPrimitive } from 'bits-ui';
  import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
  import { buttonVariants } from '#lib/components/ui/button/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';

  let { ref = $bindable(null), class: className, ...restProps }: PaginationPrimitive.NextButtonProps = $props();

  const text = useLabels();
</script>

<PaginationPrimitive.NextButton
  bind:ref
  aria-label={text.labels.nextPage}
  class={cn(buttonVariants({ variant: 'ghost', size: 'default' }), 'pr-1.5!', className)}
  {...restProps}
>
  <span class="hidden sm:block">{text.labels.next}</span>
  <ChevronRightIcon
    data-icon="inline-end"
    class="cn-rtl-flip"
  />
</PaginationPrimitive.NextButton>
