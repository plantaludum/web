<script
  module
  lang="ts"
>
  import { expect, fn, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { checkMarks, checkRowHeight } from '../../../../../test/surfaces.js';
  import * as ContextMenu from './index.js';

  const onrename = fn();

  const { Story } = preview.meta({ title: 'Surfaces/Context Menu', component: ContextMenu.Root });
</script>

{#snippet menu()}
  <ContextMenu.Root>
    <ContextMenu.Trigger class="flex h-32 w-64 items-center justify-center rounded-lg border border-dashed text-sm">
      Right click here
    </ContextMenu.Trigger>
    <ContextMenu.Content class="w-56">
      <ContextMenu.Group>
        <ContextMenu.Label>Meadow</ContextMenu.Label>
        <ContextMenu.Item onSelect={onrename}>Rename <ContextMenu.Shortcut>⌘R</ContextMenu.Shortcut></ContextMenu.Item>
        <ContextMenu.Item disabled>Merge</ContextMenu.Item>
        <ContextMenu.Sub>
          <ContextMenu.SubTrigger>Share</ContextMenu.SubTrigger>
          <ContextMenu.SubContent><ContextMenu.Item>By email</ContextMenu.Item></ContextMenu.SubContent>
        </ContextMenu.Sub>
      </ContextMenu.Group>
      <ContextMenu.Separator />
      <ContextMenu.CheckboxItem checked>Scientific names</ContextMenu.CheckboxItem>
      <ContextMenu.Separator />
      <ContextMenu.RadioGroup
        value="name"
        aria-label="Order"
      >
        <ContextMenu.RadioItem value="name">By name</ContextMenu.RadioItem>
        <ContextMenu.RadioItem value="date">By date</ContextMenu.RadioItem>
      </ContextMenu.RadioGroup>
      <ContextMenu.Separator />
      <ContextMenu.Item variant="destructive">Delete</ContextMenu.Item>
    </ContextMenu.Content>
  </ContextMenu.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async ({ canvas, userEvent }) => {
    onrename.mockClear();
    const trigger = canvas.getByText('Right click here');
    const open = async () => {
      await userEvent.pointer({ keys: '[MouseRight]', target: trigger });
      const menu = await screen.findByRole('menu');
      await waitFor(() => expect(menu).toContainElement(document.activeElement as HTMLElement));
      return menu;
    };

    let menu = await open();
    await userEvent.keyboard('{ArrowDown}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: /Rename/ })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Enter}');
    await expect(onrename).toHaveBeenCalledOnce();
    await waitFor(() => expect(menu).not.toBeInTheDocument());

    menu = await open();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(menu).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  }}
>
  {#snippet template()}{@render menu()}{/snippet}
</Story>

<Story
  name="Open"
  play={async ({ canvas, userEvent }) => {
    await userEvent.pointer({ keys: '[MouseRight]', target: canvas.getByText('Right click here') });
    await waitFor(() => expect(screen.getByRole('menu')).toBeVisible());
    await expect(screen.getByRole('menu')).toHaveStyle({ outlineStyle: 'none' });
    await checkRowHeight();
    await checkMarks();
  }}
>
  {#snippet template()}{@render menu()}{/snippet}
</Story>
