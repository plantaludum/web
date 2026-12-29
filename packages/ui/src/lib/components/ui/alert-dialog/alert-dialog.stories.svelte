<script
  module
  lang="ts"
>
  import { expect, waitFor, within } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import TrashIcon from '@lucide/svelte/icons/trash-2';
  import { checkModal, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import * as AlertDialog from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Alert Dialog', component: AlertDialog.Root });
</script>

{#snippet alertDialog(props: { size?: 'default' | 'sm'; media?: boolean })}
  <AlertDialog.Root>
    <AlertDialog.Trigger>
      {#snippet child({ props })}<Button
          {...props}
          variant="destructive"
        >
          Delete
        </Button>{/snippet}
    </AlertDialog.Trigger>
    <AlertDialog.Content size={props.size}>
      <AlertDialog.Header>
        {#if props.media}<AlertDialog.Media><TrashIcon /></AlertDialog.Media>{/if}
        <AlertDialog.Title>Delete the list?</AlertDialog.Title>
        <AlertDialog.Description>Its 14 sightings are deleted too.</AlertDialog.Description>
      </AlertDialog.Header>
      <AlertDialog.Footer>
        <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
        <AlertDialog.Action variant="destructive">Delete the list</AlertDialog.Action>
      </AlertDialog.Footer>
    </AlertDialog.Content>
  </AlertDialog.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={(page) => checkModal(page, 'Delete', 'alertdialog')}
>
  {#snippet template()}{@render alertDialog({})}{/snippet}
</Story>

<Story
  name="Not closed by a click outside"
  play={async (page) => {
    const { surface } = await openWithKeyboard(page, 'Delete', 'alertdialog');
    const overlay = document.querySelector('[data-slot="alert-dialog-overlay"]')!;
    await page.userEvent.click(overlay);
    await expect(surface).toBeVisible();
    await page.userEvent.click(within(surface).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(surface).not.toBeInTheDocument());
  }}
>
  {#snippet template()}{@render alertDialog({})}{/snippet}
</Story>

<Story
  name="With a media"
  play={async (page) => {
    await openWithKeyboard(page, 'Delete', 'alertdialog');
  }}
>
  {#snippet template()}{@render alertDialog({ media: true })}{/snippet}
</Story>

<Story
  name="Small"
  play={async (page) => {
    await openWithKeyboard(page, 'Delete', 'alertdialog');
  }}
>
  {#snippet template()}{@render alertDialog({ media: true, size: 'sm' })}{/snippet}
</Story>
