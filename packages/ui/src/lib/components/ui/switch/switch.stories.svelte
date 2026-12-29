<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Label } from '../label/index.js';
  import { Switch } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Switch', component: Switch });
</script>

<Story
  name="States"
  play={async ({ canvas, userEvent }) => {
    const off = canvas.getByRole('switch', { name: 'Off' });
    await userEvent.tab();
    await expect(off).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(off).toHaveAttribute('aria-checked', 'true');
    await expect(canvas.getByRole('switch', { name: 'On' })).toHaveAttribute('aria-checked', 'true');
  }}
>
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {#each [['Off', {}], ['On', { checked: true }], ['Small', { size: 'sm', checked: true }], ['In error', { 'aria-invalid': true }], ['Disabled', { disabled: true }], ['On and disabled', { checked: true, disabled: true }]] as const as [name, props] (name)}
        <div class="flex items-center gap-2">
          <Switch
            id="switch-{name}"
            {...props}
          />
          <Label
            for="switch-{name}"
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
