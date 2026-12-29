<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Textarea } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Textarea', component: Textarea });
</script>

<Story
  name="States"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'In error' })).toBeInvalid();
    await expect(canvas.getByRole('textbox', { name: 'Disabled' })).toBeDisabled();
  }}
>
  {#snippet template()}
    <div class="flex max-w-xs flex-col gap-4">
      <Textarea
        aria-label="Default"
        placeholder="Describe the plant"
      />
      <Textarea
        aria-label="Filled"
        value="Leaves in a rosette, white flowers with a yellow heart."
      />
      <Textarea
        aria-label="In error"
        aria-invalid="true"
        value="Too short"
      />
      <Textarea
        aria-label="Disabled"
        disabled
        placeholder="Describe the plant"
      />
    </div>
  {/snippet}
</Story>
