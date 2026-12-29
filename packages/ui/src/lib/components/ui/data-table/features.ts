import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  type Column,
  type Row,
  type RowData,
  type SvelteTable,
} from '@tanstack/svelte-table';

/** What a data table can do. Pass it to `createTable` and `createColumnHelper` of TanStack Table. */
export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableInstance<TData extends RowData> = SvelteTable<DataTableFeatures, TData>;
export type DataTableRow<TData extends RowData> = Row<DataTableFeatures, TData>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a head does not depend on the type of its cells
export type DataTableColumn<TData extends RowData> = Column<DataTableFeatures, TData, any>;

/*
 * What the parts of a column need from the table. They take no type of row: `renderComponent` of
 * TanStack Table cannot infer it.
 */
export type DataTableSelectAllTable = Pick<
  DataTableInstance<RowData>,
  'getIsAllPageRowsSelected' | 'getIsSomePageRowsSelected' | 'toggleAllPageRowsSelected'
>;
export type DataTableSelectableRow = Pick<DataTableRow<RowData>, 'getIsSelected' | 'toggleSelected'>;
export type DataTableSortableColumn = Pick<DataTableColumn<RowData>, 'getIsSorted' | 'getToggleSortingHandler'>;
