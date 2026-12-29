<script
  module
  lang="ts"
>
  import { expect, screen, waitFor, within } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import DataTableDemo from '../../../../../test/DataTableDemo.svelte';

  const { Story } = preview.meta({ title: 'Display/Data Table', component: DataTableDemo });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    const head = canvas.getByRole('columnheader', { name: 'Name' });
    const names = () =>
      canvas
        .getAllByRole('row')
        .slice(1)
        .map((row) => within(row).getAllByRole('cell')[1]?.textContent.trim());
    await expect(head).toHaveAttribute('aria-sort', 'none');

    canvas.getByRole('button', { name: 'Name' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(head).toHaveAttribute('aria-sort', 'ascending');
    await expect(names()).toEqual(['Buttercup', 'Cornflower', 'Daisy']);
    await userEvent.keyboard('{Enter}');
    await expect(head).toHaveAttribute('aria-sort', 'descending');
    await expect(names()).toEqual(['Yarrow', 'Poppy', 'Daisy']);

    await userEvent.click(canvas.getAllByRole('checkbox', { name: 'Select the row' })[0]!);
    await expect(canvas.getByText('1 of 5 selected')).toBeVisible();
    await expect(canvas.getByRole('checkbox', { name: 'Select all rows' })).toBePartiallyChecked();

    await userEvent.click(canvas.getByRole('button', { name: 'Go to next page' }));
    await expect(names()).toEqual(['Cornflower', 'Buttercup']);
    await expect(canvas.getByRole('button', { name: 'Go to next page' })).toBeDisabled();
  }}
/>

<Story
  name="Filtered, then empty"
  play={async ({ canvas, userEvent }) => {
    const filter = canvas.getByRole('textbox', { name: 'Filter by name' });
    await userEvent.type(filter, 'pop');
    await waitFor(() => expect(canvas.getAllByRole('row')).toHaveLength(2));
    await userEvent.type(filter, 'zzz');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('No result'));
  }}
/>

<Story
  name="Hidden column"
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Columns' }).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await screen.findByRole('menuitemcheckbox', { name: 'Scientific name' }));
    await waitFor(() => expect(canvas.queryByText('Scientific name')).not.toBeInTheDocument());
  }}
/>

<Story
  name="Row actions"
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('button', { name: 'Actions of Poppy' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(await screen.findByRole('menuitem', { name: 'Delete' })).toBeInTheDocument();
  }}
/>

<Story
  name="Loading"
  args={{ loading: true }}
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading');
  }}
/>

<Story
  name="Empty"
  args={{ data: [] }}
/>
