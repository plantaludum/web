<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import BoldIcon from '@lucide/svelte/icons/bold';
  import { Toggle } from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Toggle', component: Toggle });
</script>

<Story
  name="States"
  play={async ({ canvas, userEvent }) => {
    const toggle = canvas.getByRole('button', { name: 'Default off' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    toggle.focus();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getAllByRole('button', { name: 'Disabled' })[0]).toBeDisabled();
  }}
>
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {#each ['default', 'outline'] as const as variant (variant)}
        <div class="flex items-center gap-4">
          <Toggle
            {variant}
            aria-label="{variant === 'default' ? 'Default' : 'Outline'} off"
          >
            <BoldIcon />
          </Toggle>
          <Toggle
            {variant}
            pressed
            aria-label="{variant} on"
          >
            <BoldIcon />
          </Toggle>
          <Toggle
            {variant}
            size="sm"
          >
            <BoldIcon /> Small
          </Toggle>
          <Toggle
            {variant}
            size="lg"
          >
            <BoldIcon /> Large
          </Toggle>
          <Toggle
            {variant}
            disabled
          >
            <BoldIcon /> Disabled
          </Toggle>
          <Toggle
            {variant}
            aria-invalid="true"
          >
            <BoldIcon /> In error
          </Toggle>
        </div>
      {/each}
    </div>
  {/snippet}
</Story>
