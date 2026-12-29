<script
  module
  lang="ts"
>
  import { expect, fn, screen, waitFor } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import PencilIcon from '@lucide/svelte/icons/pencil';
  import TrashIcon from '@lucide/svelte/icons/trash-2';
  import { checkMarks, checkRowHeight, closeWithEscape, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import * as DropdownMenu from './index.js';

  const onrename = fn();

  const { Story } = preview.meta({ title: 'Surfaces/Dropdown Menu', component: DropdownMenu.Root });
</script>

{#snippet menu()}
  <DropdownMenu.Root>
    <DropdownMenu.Trigger>
      {#snippet child({ props })}<Button
          {...props}
          variant="outline"
        >
          List
        </Button>{/snippet}
    </DropdownMenu.Trigger>
    <DropdownMenu.Content class="w-56">
      <DropdownMenu.Group>
        <DropdownMenu.Label>Meadow</DropdownMenu.Label>
        <DropdownMenu.Item onSelect={onrename}>
          <PencilIcon /> Rename <DropdownMenu.Shortcut>⌘R</DropdownMenu.Shortcut>
        </DropdownMenu.Item>
        <DropdownMenu.Item disabled>Merge</DropdownMenu.Item>
        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
          <DropdownMenu.SubContent>
            <DropdownMenu.Item>By email</DropdownMenu.Item>
            <DropdownMenu.Item>By link</DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Group>
      <DropdownMenu.Separator />
      <DropdownMenu.CheckboxItem checked>Scientific names</DropdownMenu.CheckboxItem>
      <DropdownMenu.Separator />
      <DropdownMenu.RadioGroup
        value="name"
        aria-label="Order"
      >
        <DropdownMenu.RadioItem value="name">By name</DropdownMenu.RadioItem>
        <DropdownMenu.RadioItem value="date">By date</DropdownMenu.RadioItem>
      </DropdownMenu.RadioGroup>
      <DropdownMenu.Separator />
      <DropdownMenu.Item variant="destructive"><TrashIcon /> Delete</DropdownMenu.Item>
    </DropdownMenu.Content>
  </DropdownMenu.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={async (page) => {
    onrename.mockClear();
    const { userEvent } = page;
    let opened = await openWithKeyboard(page, 'List', 'menu');
    const rename = screen.getByRole('menuitem', { name: /Rename/ });
    await waitFor(() => expect(rename).toHaveAttribute('data-highlighted'));
    await userEvent.keyboard('{ArrowDown}');
    const share = screen.getByRole('menuitem', { name: 'Share' });
    await expect(share).toHaveAttribute('data-highlighted');
    await expect(share).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'By email' })).toHaveFocus());
    await userEvent.keyboard('{ArrowLeft}');
    await waitFor(() => expect(share).toHaveFocus());
    await closeWithEscape(page, opened);

    opened = await openWithKeyboard(page, 'List', 'menu');
    await userEvent.keyboard('{Enter}');
    await expect(onrename).toHaveBeenCalledOnce();
    await waitFor(() => expect(opened.surface).not.toBeInTheDocument());
  }}
>
  {#snippet template()}{@render menu()}{/snippet}
</Story>

<Story
  name="Open"
  play={async (page) => {
    await openWithKeyboard(page, 'List', 'menu');
    await expect(screen.getByRole('menuitemcheckbox', { name: 'Scientific names' })).toBeChecked();
    await expect(screen.getByRole('menuitemradio', { name: 'By name' })).toBeChecked();
    await expect(screen.getByRole('menuitem', { name: 'Merge' })).toHaveAttribute('aria-disabled', 'true');
    await checkRowHeight();
    await checkMarks();
  }}
>
  {#snippet template()}{@render menu()}{/snippet}
</Story>

<Story
  name="Open submenu"
  play={async (page) => {
    await openWithKeyboard(page, 'List', 'menu');
    await page.userEvent.keyboard('{ArrowDown}{ArrowRight}');
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'By email' })).toBeVisible());
  }}
>
  {#snippet template()}{@render menu()}{/snippet}
</Story>
