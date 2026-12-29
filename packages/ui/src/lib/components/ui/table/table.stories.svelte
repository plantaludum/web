<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Badge } from '../badge/index.js';
  import * as Table from './index.js';

  const rows = [
    ['Daisy', 'Common', 128],
    ['Poppy', 'Common', 42],
    ['Cornflower', 'Rare', 17],
  ] as const;

  const { Story } = preview.meta({ title: 'Display/Table', component: Table.Root });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Sightings of the month' })).toBeVisible();
    await expect(canvas.getAllByRole('columnheader')).toHaveLength(3);
  }}
>
  {#snippet template()}
    <Table.Root class="max-w-xl">
      <Table.Caption>Sightings of the month</Table.Caption>
      <Table.Header>
        <Table.Row>
          <Table.Head>Plant</Table.Head>
          <Table.Head>Status</Table.Head>
          <Table.Head class="text-end">Sightings</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {#each rows as [name, status, count], index (name)}
          <Table.Row data-state={index === 1 ? 'selected' : undefined}>
            <Table.Cell class="font-medium">{name}</Table.Cell>
            <Table.Cell><Badge variant="outline">{status}</Badge></Table.Cell>
            <Table.Cell class="text-end tabular-nums">{count}</Table.Cell>
          </Table.Row>
        {/each}
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.Cell colspan={2}>Total</Table.Cell>
          <Table.Cell class="text-end tabular-nums">187</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  {/snippet}
</Story>
