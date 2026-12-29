import Columns from './data-table-columns.svelte';
import Pagination from './data-table-pagination.svelte';
import RowActions from './data-table-row-actions.svelte';
import SelectAll from './data-table-select-all.svelte';
import SelectRow from './data-table-select-row.svelte';
import SortButton from './data-table-sort-button.svelte';
import Root from './data-table.svelte';

export { dataTableFeatures } from './features.js';
export type { DataTableColumn, DataTableFeatures, DataTableInstance, DataTableRow } from './features.js';

export {
  Root,
  Columns,
  Pagination,
  RowActions,
  SelectAll,
  SelectRow,
  SortButton,
  //
  Root as DataTable,
  Columns as DataTableColumns,
  Pagination as DataTablePagination,
  RowActions as DataTableRowActions,
  SelectAll as DataTableSelectAll,
  SelectRow as DataTableSelectRow,
  SortButton as DataTableSortButton,
};
