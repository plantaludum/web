<script lang="ts">
  import { createColumnHelper, createTable, renderComponent, renderSnippet } from '@tanstack/svelte-table';
  import * as DataTable from '../src/lib/components/ui/data-table/index.js';
  import * as DropdownMenu from '../src/lib/components/ui/dropdown-menu/index.js';
  import { Input } from '../src/lib/components/ui/input/index.js';

  type Plant = { id: string; name: string; scientificName: string; sightings: number };

  const plants: Plant[] = [
    { id: '1', name: 'Poppy', scientificName: 'Papaver rhoeas', sightings: 42 },
    { id: '2', name: 'Daisy', scientificName: 'Bellis perennis', sightings: 128 },
    { id: '3', name: 'Cornflower', scientificName: 'Centaurea cyanus', sightings: 17 },
    { id: '4', name: 'Yarrow', scientificName: 'Achillea millefolium', sightings: 64 },
    { id: '5', name: 'Buttercup', scientificName: 'Ranunculus acris', sightings: 88 },
  ];

  let { data = plants, loading = false }: { data?: Plant[]; loading?: boolean } = $props();

  const helper = createColumnHelper<typeof DataTable.dataTableFeatures, Plant>();

  const table = createTable({
    features: DataTable.dataTableFeatures,
    get data() {
      return data;
    },
    getRowId: (plant) => plant.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 3 } },
    columns: helper.columns([
      helper.display({
        id: 'select',
        header: ({ table }) => renderComponent(DataTable.SelectAll, { table }),
        cell: ({ row }) => renderComponent(DataTable.SelectRow, { row }),
      }),
      helper.accessor('name', {
        header: ({ column }) => renderComponent(DataTable.SortButton, { column, label: 'Name' }),
      }),
      helper.accessor('scientificName', {
        header: 'Scientific name',
        cell: ({ getValue }) => renderSnippet(scientificName, getValue()),
      }),
      helper.accessor('sightings', {
        header: ({ column }) => renderComponent(DataTable.SortButton, { column, label: 'Sightings' }),
      }),
      helper.display({
        id: 'actions',
        header: () => renderSnippet(hiddenHead, 'Actions'),
        cell: ({ row }) => renderSnippet(actions, row.original.name),
      }),
    ]),
  });
</script>

{#snippet scientificName(name: string)}
  <i class="text-scientific-name-sm">{name}</i>
{/snippet}

{#snippet hiddenHead(name: string)}
  <span class="sr-only">{name}</span>
{/snippet}

{#snippet actions(name: string)}
  <DataTable.RowActions aria-label="Actions of {name}">
    <DropdownMenu.Item>Open</DropdownMenu.Item>
    <DropdownMenu.Item variant="destructive">Delete</DropdownMenu.Item>
  </DataTable.RowActions>
{/snippet}

<div class="flex max-w-3xl flex-col gap-4">
  <div class="flex justify-between gap-2">
    <Input
      class="max-w-xs"
      aria-label="Filter by name"
      placeholder="Filter by name"
      bind:value={
        () => String(table.getColumn('name')?.getFilterValue() ?? ''),
        (value) => table.getColumn('name')?.setFilterValue(value)
      }
    />
    <DataTable.Columns
      {table}
      label="Columns"
      names={{ scientificName: 'Scientific name', sightings: 'Sightings' }}
    />
  </div>
  <DataTable.Root
    {table}
    {loading}
    aria-label="Plants"
  />
  <DataTable.Pagination {table}>
    {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} selected
  </DataTable.Pagination>
</div>
