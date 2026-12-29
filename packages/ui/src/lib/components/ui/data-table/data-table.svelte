<script
  lang="ts"
  generics="TData extends RowData"
>
  import { FlexRender, type RowData } from '@tanstack/svelte-table';
  import { Skeleton } from '#lib/components/ui/skeleton/index.js';
  import * as Table from '#lib/components/ui/table/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import { cn } from '#lib/utils.js';
  import type { DataTableColumn, DataTableInstance } from './features.js';

  let {
    table,
    loading = false,
    empty,
    class: className,
    'aria-label': ariaLabel,
  }: {
    table: DataTableInstance<TData>;
    loading?: boolean;
    /** What the table says when it has no row. "No result" by default. */
    empty?: string;
    class?: string;
    'aria-label'?: string;
  } = $props();

  const text = useLabels();

  const rows = $derived(table.getRowModel().rows);
  const columns = $derived(table.getVisibleLeafColumns());
  const message = $derived(empty ?? text.labels.noResult);

  const direction = (column: DataTableColumn<TData>) => {
    if (!column.getCanSort()) return undefined;
    const sorted = column.getIsSorted();
    if (!sorted) return 'none';
    return sorted === 'asc' ? 'ascending' : 'descending';
  };
</script>

<div
  data-slot="data-table"
  class={cn('overflow-hidden rounded-lg border', className)}
>
  <Table.Root
    aria-label={ariaLabel}
    aria-busy={loading}
  >
    <Table.Header>
      {#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
        <Table.Row>
          {#each headerGroup.headers as header (header.id)}
            <Table.Head aria-sort={direction(header.column)}>
              {#if !header.isPlaceholder}
                <FlexRender {header} />
              {/if}
            </Table.Head>
          {/each}
        </Table.Row>
      {/each}
    </Table.Header>
    <Table.Body>
      {#if loading}
        {#each { length: 3 }, row (row)}
          <Table.Row>
            {#each columns as column (column.id)}
              <Table.Cell><Skeleton class="h-4 w-full" /></Table.Cell>
            {/each}
          </Table.Row>
        {/each}
      {:else}
        {#each rows as row (row.id)}
          <Table.Row data-state={row.getIsSelected() ? 'selected' : undefined}>
            {#each row.getVisibleCells() as cell (cell.id)}
              <Table.Cell><FlexRender {cell} /></Table.Cell>
            {/each}
          </Table.Row>
        {:else}
          <Table.Row>
            <Table.Cell
              colspan={columns.length}
              class="h-24 text-center"
            >
              {message}
            </Table.Cell>
          </Table.Row>
        {/each}
      {/if}
    </Table.Body>
  </Table.Root>
  <span
    role="status"
    class="sr-only"
  >
    {loading ? text.labels.loading : rows.length === 0 ? message : ''}
  </span>
</div>
