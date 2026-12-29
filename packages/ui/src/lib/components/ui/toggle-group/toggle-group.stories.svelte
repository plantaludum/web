<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import BoldIcon from '@lucide/svelte/icons/bold';
  import ItalicIcon from '@lucide/svelte/icons/italic';
  import UnderlineIcon from '@lucide/svelte/icons/underline';
  import * as ToggleGroup from './index.js';

  const items = [
    ['bold', 'Bold', BoldIcon],
    ['italic', 'Italic', ItalicIcon],
    ['underline', 'Underline', UnderlineIcon],
  ] as const;

  const { Story } = preview.meta({ title: 'Forms/Toggle Group', component: ToggleGroup.Root });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    const bold = canvas.getAllByRole('button', { name: 'Bold' })[0]!;
    const italic = canvas.getAllByRole('button', { name: 'Italic' })[0]!;
    await expect(bold).toHaveAttribute('aria-pressed', 'true');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await expect(italic).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(italic).toHaveAttribute('aria-pressed', 'true');
  }}
>
  {#snippet template()}
    <div class="flex flex-col items-start gap-6">
      {#each [{ variant: 'default' }, { variant: 'outline' }, { variant: 'outline', spacing: 2 }, { variant: 'outline', size: 'sm' }, { variant: 'outline', size: 'lg' }, { variant: 'outline', orientation: 'vertical' }, { disabled: true }] as const as props, index (index)}
        <ToggleGroup.Root
          type="multiple"
          value={['bold']}
          aria-label="Style of the text {index}"
          {...props}
        >
          {#each items as [value, name, Icon] (value)}
            <ToggleGroup.Item
              {value}
              aria-label={name}
            >
              <Icon />
            </ToggleGroup.Item>
          {/each}
        </ToggleGroup.Root>
      {/each}
    </div>
  {/snippet}
</Story>

<Story
  name="Single choice"
  play={async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('radio', { name: 'Italic' })).toBeChecked();
    await expect(canvas.getByRole('radio', { name: 'Bold' })).not.toBeChecked();
  }}
>
  {#snippet template()}
    <ToggleGroup.Root
      type="single"
      value="bold"
      variant="outline"
      aria-label="Style of the text"
    >
      {#each items as [value, name, Icon] (value)}
        <ToggleGroup.Item
          {value}
          aria-label={name}
        >
          <Icon />
        </ToggleGroup.Item>
      {/each}
    </ToggleGroup.Root>
  {/snippet}
</Story>
