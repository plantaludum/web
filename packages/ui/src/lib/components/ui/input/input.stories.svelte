<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Input } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Input', component: Input });
</script>

<Story
  name="States"
  play={async ({ canvas, userEvent }) => {
    await userEvent.type(canvas.getByRole('textbox', { name: 'Default' }), 'Bellis perennis');
    await expect(canvas.getByRole('textbox', { name: 'Default' })).toHaveValue('Bellis perennis');
    await expect(canvas.getByRole('textbox', { name: 'In error' })).toBeInvalid();
    await expect(canvas.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
  }}
>
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-4">
      <Input
        aria-label="Default"
        placeholder="Search a plant"
      />
      <Input
        aria-label="Filled"
        value="Bellis perennis"
      />
      <Input
        aria-label="In error"
        aria-invalid="true"
        value="Bellis perennis"
      />
      <Input
        aria-label="Disabled"
        disabled
        placeholder="Search a plant"
      />
      <Input
        aria-label="File"
        type="file"
      />
    </div>
  {/snippet}
</Story>

<Story
  name="In error with the focus"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('textbox')).toHaveFocus();
  }}
>
  {#snippet template()}
    <Input
      aria-label="Name"
      aria-invalid="true"
      value="Bellis perennis"
      class="max-w-xs"
    />
  {/snippet}
</Story>
