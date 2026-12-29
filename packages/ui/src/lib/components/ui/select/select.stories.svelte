<script
  module
  lang="ts"
>
  import { expect, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as Select from './index.js';

  const plants = [
    ['daisy', 'Daisy'],
    ['poppy', 'Poppy'],
    ['cornflower', 'Cornflower'],
  ] as const;

  const { Story } = preview.meta({ title: 'Forms/Select', component: Select.Root });
</script>

{#snippet plantSelect(props: {
  value?: string;
  disabled?: boolean;
  invalid?: boolean;
  size?: 'sm' | 'default';
  name: string;
})}
  <Select.Root
    type="single"
    value={props.value}
    disabled={props.disabled}
  >
    <Select.Trigger
      class="w-48"
      size={props.size}
      aria-label={props.name}
      aria-invalid={props.invalid}
    >
      {plants.find(([value]) => value === props.value)?.[1] ?? 'Choose a plant'}
    </Select.Trigger>
    <Select.Content>
      <Select.Group>
        <Select.Label>Meadow</Select.Label>
        {#each plants as [value, label] (value)}
          <Select.Item
            {value}
            {label}
          />
        {/each}
      </Select.Group>
      <Select.Separator />
      <Select.Group>
        <Select.Item
          value="orchid"
          label="Orchid"
          disabled
        />
      </Select.Group>
    </Select.Content>
  </Select.Root>
{/snippet}

<Story name="States">
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {@render plantSelect({ name: 'Default' })}
      {@render plantSelect({ name: 'Filled', value: 'daisy' })}
      {@render plantSelect({ name: 'Small', value: 'daisy', size: 'sm' })}
      {@render plantSelect({ name: 'In error', invalid: true })}
      {@render plantSelect({ name: 'Disabled', disabled: true })}
    </div>
  {/snippet}
</Story>

<Story
  name="Used with the keyboard"
  play={async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Plant' });
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Daisy' })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    await expect(canvas.getByText('poppy')).toBeVisible();

    await userEvent.keyboard('{Enter}');
    await screen.findByRole('listbox');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  }}
>
  {#snippet template()}
    {let value = $state('')}
    <Select.Root
      type="single"
      bind:value
    >
      <Select.Trigger
        class="w-48"
        aria-label="Plant"
      >
        {value || 'Choose a plant'}
      </Select.Trigger>
      <Select.Content>
        {#each plants as [value, label] (value)}
          <Select.Item
            {value}
            {label}
          />
        {/each}
      </Select.Content>
    </Select.Root>
  {/snippet}
</Story>

<Story
  name="Open"
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('combobox').focus();
    await userEvent.keyboard('{Enter}');
    await expect(await screen.findByRole('option', { name: 'Daisy' })).toHaveAttribute('aria-selected', 'true');
  }}
>
  {#snippet template()}
    {@render plantSelect({ name: 'Plant', value: 'daisy' })}
  {/snippet}
</Story>
