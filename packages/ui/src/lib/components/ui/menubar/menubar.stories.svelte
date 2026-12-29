<script
  module
  lang="ts"
>
  import { expect, fn, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { checkMarks, checkRowHeight } from '../../../../../test/surfaces.js';
  import * as Menubar from './index.js';

  const onnew = fn();

  const { Story } = preview.meta({ title: 'Surfaces/Menubar', component: Menubar.Root });
</script>

{#snippet menubar()}
  <Menubar.Root
    class="w-fit"
    aria-label="Lists"
  >
    <Menubar.Menu>
      <Menubar.Trigger>List</Menubar.Trigger>
      <Menubar.Content>
        <Menubar.Item onSelect={onnew}>New <Menubar.Shortcut>⌘N</Menubar.Shortcut></Menubar.Item>
        <Menubar.Item disabled>Merge</Menubar.Item>
        <Menubar.Sub>
          <Menubar.SubTrigger>Share</Menubar.SubTrigger>
          <Menubar.SubContent><Menubar.Item>By email</Menubar.Item></Menubar.SubContent>
        </Menubar.Sub>
        <Menubar.Separator />
        <Menubar.Item variant="destructive">Delete</Menubar.Item>
      </Menubar.Content>
    </Menubar.Menu>
    <Menubar.Menu>
      <Menubar.Trigger>View</Menubar.Trigger>
      <Menubar.Content>
        <Menubar.CheckboxItem checked>Scientific names</Menubar.CheckboxItem>
        <Menubar.Separator />
        <Menubar.RadioGroup
          value="name"
          aria-label="Order"
        >
          <Menubar.RadioItem value="name">By name</Menubar.RadioItem>
          <Menubar.RadioItem value="date">By date</Menubar.RadioItem>
        </Menubar.RadioGroup>
      </Menubar.Content>
    </Menubar.Menu>
    <Menubar.Menu>
      <Menubar.Trigger disabled>Help</Menubar.Trigger>
    </Menubar.Menu>
  </Menubar.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async ({ canvas, userEvent }) => {
    onnew.mockClear();
    const list = canvas.getByRole('menuitem', { name: 'List' });
    await userEvent.tab();
    await expect(list).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('menuitem', { name: 'View' })).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: /New/ })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(list).toHaveFocus());

    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: /New/ })).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{Enter}');
    await expect(onnew).toHaveBeenCalledOnce();
  }}
>
  {#snippet template()}{@render menubar()}{/snippet}
</Story>

<Story
  name="Open"
  play={async ({ canvas, userEvent }) => {
    canvas.getByRole('menuitem', { name: 'View' }).focus();
    await userEvent.keyboard('{Enter}');
    await expect(await screen.findByRole('menuitemcheckbox', { name: 'Scientific names' })).toBeChecked();
    await checkRowHeight();
    await checkMarks();
  }}
>
  {#snippet template()}{@render menubar()}{/snippet}
</Story>
