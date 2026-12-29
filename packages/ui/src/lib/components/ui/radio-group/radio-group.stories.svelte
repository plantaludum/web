<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Label } from '../label/index.js';
  import * as RadioGroup from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Radio Group', component: RadioGroup.Root });
</script>

<Story
  name="Default"
  play={async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'Level' })).toBeVisible();
    await userEvent.tab();
    await expect(canvas.getByRole('radio', { name: 'Beginner' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    const next = canvas.getByRole('radio', { name: 'Confirmed' });
    await expect(next).toHaveFocus();
    await expect(next).toBeChecked();
  }}
>
  {#snippet template()}
    <RadioGroup.Root
      value="beginner"
      aria-label="Level"
    >
      {#each ['Beginner', 'Confirmed', 'Expert'] as name (name)}
        <div class="flex items-center gap-2">
          <RadioGroup.Item
            value={name.toLowerCase()}
            id="radio-{name}"
          />
          <Label for="radio-{name}">{name}</Label>
        </div>
      {/each}
    </RadioGroup.Root>
  {/snippet}
</Story>

<Story name="In error and disabled">
  {#snippet template()}
    <div class="flex flex-col gap-6">
      <RadioGroup.Root
        aria-label="In error"
        aria-invalid="true"
      >
        <RadioGroup.Item
          value="one"
          aria-label="One"
          aria-invalid="true"
        />
        <RadioGroup.Item
          value="two"
          aria-label="Two"
          aria-invalid="true"
        />
      </RadioGroup.Root>
      <RadioGroup.Root
        aria-label="Disabled"
        value="one"
        disabled
      >
        <RadioGroup.Item
          value="one"
          aria-label="One"
        />
        <RadioGroup.Item
          value="two"
          aria-label="Two"
        />
      </RadioGroup.Root>
    </div>
  {/snippet}
</Story>
