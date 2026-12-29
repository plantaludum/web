<script lang="ts">
  import { Checkbox } from '#lib/components/ui/checkbox/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import type { DataTableSelectAllTable } from './features.js';

  let { table }: { table: DataTableSelectAllTable } = $props();

  const text = useLabels();
</script>

<Checkbox
  aria-label={text.labels.selectAllRows}
  bind:checked={() => table.getIsAllPageRowsSelected(), (checked) => table.toggleAllPageRowsSelected(checked)}
  indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
/>
