<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Label } from '../label/index.js';
  import { Checkbox } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Checkbox', component: Checkbox });
</script>

<Story
  name="States"
  play={async ({ canvas, userEvent }) => {
    const checkbox = canvas.getByRole('checkbox', { name: 'Unchecked' });
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
    await userEvent.keyboard(' ');
    await expect(checkbox).not.toBeChecked();
    await expect(canvas.getByRole('checkbox', { name: 'Mixed' })).toBePartiallyChecked();
    await expect(canvas.getByRole('checkbox', { name: 'In error' })).toHaveAttribute('aria-invalid', 'true');
  }}
>
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {#each [['Unchecked', {}], ['Checked', { checked: true }], ['Mixed', { indeterminate: true }], ['In error', { 'aria-invalid': true }], ['Disabled', { disabled: true }], ['Checked and disabled', { checked: true, disabled: true }]] as const as [name, props] (name)}
        <div class="flex items-center gap-2">
          <Checkbox
            id="checkbox-{name}"
            {...props}
          />
          <Label
            for="checkbox-{name}"
            class={['disabled' in props && 'opacity-50']}
            aria-disabled={'disabled' in props}
          >
            {name}
          </Label>
        </div>
      {/each}
    </div>
  {/snippet}
</Story>
