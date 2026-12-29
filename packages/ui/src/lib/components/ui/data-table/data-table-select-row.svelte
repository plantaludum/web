<script lang="ts">
  import { Checkbox } from '#lib/components/ui/checkbox/index.js';
  import { useLabels } from '#lib/labels/context.js';
  import type { DataTableSelectableRow } from './features.js';

  let { row }: { row: DataTableSelectableRow } = $props();

  const text = useLabels();
</script>

<Checkbox
  aria-label={text.labels.selectRow}
  bind:checked={() => row.getIsSelected(), (checked) => row.toggleSelected(checked)}
/>
