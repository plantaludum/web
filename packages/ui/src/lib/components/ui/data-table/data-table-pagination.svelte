<script
  lang="ts"
  generics="TData extends RowData"
>
  import { Button } from '#lib/components/ui/button/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import type { RowData } from '@tanstack/svelte-table';
  import type { Snippet } from 'svelte';
  import type { DataTableInstance } from './features.js';

  let {
    table,
    children,
  }: {
    table: DataTableInstance<TData>;
    /** What the table counts, such as "2 of 40 plants selected". */
    children?: Snippet;
  } = $props();

  const text = useLabels();
</script>

<div
  data-slot="data-table-pagination"
  class="flex items-center gap-2"
>
  <div class="text-body-sm text-muted-foreground flex-1">{@render children?.()}</div>
  <Button
    variant="outline"
    size="sm"
    aria-label={text.labels.previousPage}
    disabled={!table.getCanPreviousPage()}
    onclick={() => table.previousPage()}
  >
    {text.labels.previous}
  </Button>
  <Button
    variant="outline"
    size="sm"
    aria-label={text.labels.nextPage}
    disabled={!table.getCanNextPage()}
    onclick={() => table.nextPage()}
  >
    {text.labels.next}
  </Button>
</div>
