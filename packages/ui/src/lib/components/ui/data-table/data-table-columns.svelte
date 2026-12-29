<script
  lang="ts"
  generics="TData extends RowData"
>
  import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
  import { Button } from '#lib/components/ui/button/index.js';
  import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.js';
  import type { RowData } from '@tanstack/svelte-table';
  import type { DataTableInstance } from './features.js';

  let {
    table,
    label,
    names,
  }: {
    table: DataTableInstance<TData>;
    label: string;
    /** The name of each column that can be hidden, by the id of the column. */
    names: Record<string, string>;
  } = $props();

  const columns = $derived(table.getAllLeafColumns().filter((column) => column.getCanHide() && column.id in names));
</script>

<DropdownMenu.Root>
  <DropdownMenu.Trigger>
    {#snippet child({ props })}
      <Button
        {...props}
        variant="outline"
      >
        {label}
        <ChevronDownIcon />
      </Button>
    {/snippet}
  </DropdownMenu.Trigger>
  <DropdownMenu.Content align="end">
    {#each columns as column (column.id)}
      <DropdownMenu.CheckboxItem
        bind:checked={() => column.getIsVisible(), (visible) => column.toggleVisibility(visible)}
      >
        {names[column.id]}
      </DropdownMenu.CheckboxItem>
    {/each}
  </DropdownMenu.Content>
</DropdownMenu.Root>
