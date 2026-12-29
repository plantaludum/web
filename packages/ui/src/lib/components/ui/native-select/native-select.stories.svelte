<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as NativeSelect from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Native Select', component: NativeSelect.Root });
</script>

<Story
  name="States"
  play={async ({ canvas, userEvent }) => {
    const select = canvas.getByRole('combobox', { name: 'Default' });
    await userEvent.selectOptions(select, 'poppy');
    await expect(select).toHaveValue('poppy');
    await expect(canvas.getByRole('combobox', { name: 'In error' })).toBeInvalid();
  }}
>
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {#each [['Default', {}], ['Small', { size: 'sm' }], ['In error', { 'aria-invalid': true }], ['Disabled', { disabled: true }]] as const as [name, props] (name)}
        <NativeSelect.Root
          aria-label={name}
          {...props}
        >
          <NativeSelect.Option value="">Choose a plant</NativeSelect.Option>
          <NativeSelect.OptGroup label="Meadow">
            <NativeSelect.Option value="daisy">Daisy</NativeSelect.Option>
            <NativeSelect.Option value="poppy">Poppy</NativeSelect.Option>
          </NativeSelect.OptGroup>
        </NativeSelect.Root>
      {/each}
    </div>
  {/snippet}
</Story>
