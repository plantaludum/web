<script
  module
  lang="ts"
>
  import { expect, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Combobox } from './index.js';

  const options = [
    { value: 'daisy', label: 'Pâquerette' },
    { value: 'poppy', label: 'Coquelicot' },
    { value: 'cornflower', label: 'Bleuet' },
  ];

  const { Story } = preview.meta({ title: 'Forms/Combobox', component: Combobox });
</script>

<Story name="States">
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-4">
      <Combobox
        {options}
        aria-label="Empty"
        placeholder="Search a plant"
      />
      <Combobox
        {options}
        aria-label="Filled"
        value="daisy"
      />
      <Combobox
        {options}
        aria-label="In error"
        aria-invalid="true"
        placeholder="Search a plant"
      />
      <Combobox
        {options}
        aria-label="Disabled"
        disabled
        placeholder="Search a plant"
      />
      <Combobox
        {options}
        aria-label="Several, empty"
        type="multiple"
        placeholder="Search a plant"
      />
      <Combobox
        {options}
        aria-label="Several"
        type="multiple"
        value={['cornflower', 'poppy']}
        placeholder="Add"
      />
      <Combobox
        {options}
        aria-label="Several, disabled"
        type="multiple"
        value={['poppy']}
        disabled
      />
    </div>
  {/snippet}
</Story>

<Story
  name="Single"
  args={{ options, 'aria-label': 'Plant', placeholder: 'Search a plant' }}
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Plant' });
    await userEvent.type(input, 'paq');
    await expect(await screen.findAllByRole('option')).toHaveLength(1);
    await waitFor(() => expect(screen.getByRole('option')).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    await expect(input).toHaveValue('Pâquerette');

    await userEvent.keyboard('{ArrowDown}');
    await expect(await screen.findByRole('option', { name: 'Pâquerette' })).toHaveAttribute('aria-selected', 'true');
    await expect(screen.getAllByRole('option')).toHaveLength(3);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    await expect(input).toHaveFocus();

    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  }}
/>

<Story
  name="Multiple"
  args={{ options, type: 'multiple', value: ['cornflower'], 'aria-label': 'Plants', placeholder: 'Add' }}
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Plants' });
    await userEvent.type(input, 'coq');
    await waitFor(() => expect(screen.getByRole('option')).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'Remove Coquelicot' })).toBeVisible();
    await expect(input).toHaveValue('');
    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{Backspace}');
    await expect(canvas.queryByRole('button', { name: 'Remove Coquelicot' })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Remove Bleuet' }));
    await expect(canvas.queryByRole('button', { name: 'Remove Bleuet' })).not.toBeInTheDocument();
  }}
/>

<Story
  name="Open with several values"
  args={{ options, type: 'multiple', value: ['cornflower', 'poppy'], 'aria-label': 'Plants', placeholder: 'Add' }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('combobox'));
    await expect(await screen.findAllByRole('option', { selected: true })).toHaveLength(2);
  }}
/>

<Story
  name="No result"
  args={{ options, 'aria-label': 'Plante' }}
  globals={{ locale: 'fr' }}
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox'), 'zzz');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Aucun résultat'));
  }}
/>
