<script lang="ts">
  import ArrowDownIcon from '@lucide/svelte/icons/arrow-down';
  import ArrowUpIcon from '@lucide/svelte/icons/arrow-up';
  import ArrowUpDownIcon from '@lucide/svelte/icons/arrow-up-down';
  import { Button } from '#lib/components/ui/button/index.js';
  import type { DataTableSortableColumn } from './features.js';

  let { column, label }: { column: DataTableSortableColumn; label: string } = $props();

  const Icon = $derived(
    { asc: ArrowUpIcon, desc: ArrowDownIcon, none: ArrowUpDownIcon }[column.getIsSorted() || 'none'],
  );
</script>

<!-- The direction is announced by aria-sort, which the table sets on the cell of the head. -->
<Button
  variant="ghost"
  size="sm"
  class="-ms-3"
  onclick={column.getToggleSortingHandler()}
>
  {label}
  <Icon />
</Button>
