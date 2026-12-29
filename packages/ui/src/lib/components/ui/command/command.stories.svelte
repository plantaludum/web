<script
  module
  lang="ts"
>
  import { expect, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import LeafIcon from '@lucide/svelte/icons/leaf';
  import SettingsIcon from '@lucide/svelte/icons/settings';
  import { closeWithEscape, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import * as Command from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Command', component: Command.Root });
</script>

{#snippet content()}
  <Command.Input placeholder="Search" />
  <Command.List>
    <Command.Empty>No result</Command.Empty>
    <Command.Group heading="Plants">
      <Command.Item><LeafIcon /> Daisy</Command.Item>
      <Command.Item><LeafIcon /> Poppy</Command.Item>
      <Command.Item disabled><LeafIcon /> Orchid</Command.Item>
    </Command.Group>
    <Command.Separator />
    <Command.Group heading="App">
      <Command.Item><SettingsIcon /> Settings <Command.Shortcut>⌘,</Command.Shortcut></Command.Item>
    </Command.Group>
  </Command.List>
{/snippet}

<Story
  name="Inline"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'Commands' });
    await expect(canvas.getAllByRole('option')).toHaveLength(4);
    await userEvent.type(input, 'pop');
    await waitFor(() => expect(canvas.getAllByRole('option')).toHaveLength(1));
    await expect(canvas.getByRole('option', { name: 'Poppy' })).toHaveAttribute('aria-selected', 'true');
  }}
>
  {#snippet template()}
    <Command.Root
      label="Commands"
      class="max-w-sm border"
    >
      {@render content()}
    </Command.Root>
  {/snippet}
</Story>

<Story
  name="Empty"
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('combobox', { name: 'Commands' }), 'zzz');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('No result'));
    await expect(canvas.getByRole('option')).toHaveAttribute('aria-disabled', 'true');
  }}
>
  {#snippet template()}
    <Command.Root
      label="Commands"
      class="max-w-sm border"
    >
      {@render content()}
    </Command.Root>
  {/snippet}
</Story>

{#snippet dialog()}
  {let open = $state(false)}
  <Button
    variant="outline"
    onclick={() => (open = true)}
  >
    Search a command
  </Button>
  <Command.Dialog bind:open>{@render content()}</Command.Dialog>
{/snippet}

<Story
  name="In a dialog"
  play={async (page) => {
    const opened = await openWithKeyboard(page, 'Search a command', 'dialog');
    await expect(opened.surface).toHaveAccessibleName('Command palette');
    await closeWithEscape(page, opened);
  }}
>
  {#snippet template()}{@render dialog()}{/snippet}
</Story>

<Story
  name="Open dialog"
  play={async (page) => {
    await openWithKeyboard(page, 'Search a command', 'dialog');
  }}
>
  {#snippet template()}{@render dialog()}{/snippet}
</Story>
