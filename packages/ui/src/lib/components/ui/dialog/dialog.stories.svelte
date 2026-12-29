<script
  module
  lang="ts"
>
  import { expect, within } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { checkModal, openWithKeyboard } from '../../../../../test/surfaces.js';
  import { Button } from '../button/index.js';
  import * as Field from '../field/index.js';
  import { Input } from '../input/index.js';
  import * as Dialog from './index.js';

  const { Story } = preview.meta({ title: 'Surfaces/Dialog', component: Dialog.Root });
</script>

{#snippet dialog()}
  <Dialog.Root>
    <Dialog.Trigger>
      {#snippet child({ props })}<Button
          {...props}
          variant="outline"
        >
          Rename
        </Button>{/snippet}
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>Rename the list</Dialog.Title>
        <Dialog.Description>The new name is shown to every reader.</Dialog.Description>
      </Dialog.Header>
      <Field.Field>
        <Field.Label for="dialog-name">Name</Field.Label>
        <Input
          id="dialog-name"
          value="Meadow"
        />
      </Field.Field>
      <Dialog.Footer>
        <Dialog.Close>
          {#snippet child({ props })}<Button
              {...props}
              variant="outline"
            >
              Cancel
            </Button>{/snippet}
        </Dialog.Close>
        <Button>Save</Button>
      </Dialog.Footer>
    </Dialog.Content>
  </Dialog.Root>
{/snippet}

<Story
  name="Used with the keyboard"
  play={(page) => checkModal(page, 'Rename')}
>
  {#snippet template()}{@render dialog()}{/snippet}
</Story>

<Story
  name="Open, in French"
  globals={{ locale: 'fr' }}
  play={async (page) => {
    const { surface } = await openWithKeyboard(page, 'Rename', 'dialog');
    await expect(within(surface).getByRole('button', { name: 'Fermer' })).toBeInTheDocument();
  }}
>
  {#snippet template()}{@render dialog()}{/snippet}
</Story>
