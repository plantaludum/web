<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import * as InputOTP from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Input OTP', component: InputOTP.Root });
</script>

{#snippet code(props: { value?: string; disabled?: boolean; invalid?: boolean; name: string })}
  <InputOTP.Root
    maxlength={6}
    value={props.value}
    disabled={props.disabled}
    aria-label={props.name}
    aria-invalid={props.invalid}
  >
    {#snippet children({ cells })}
      <InputOTP.Group>
        {#each cells.slice(0, 3) as cell, index (index)}
          <InputOTP.Slot
            {cell}
            aria-invalid={props.invalid}
          />
        {/each}
      </InputOTP.Group>
      <InputOTP.Separator />
      <InputOTP.Group>
        {#each cells.slice(3) as cell, index (index)}
          <InputOTP.Slot
            {cell}
            aria-invalid={props.invalid}
          />
        {/each}
      </InputOTP.Group>
    {/snippet}
  </InputOTP.Root>
{/snippet}

<Story
  name="States"
  play={async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('textbox', { name: 'Empty' });
    await userEvent.type(input, '123');
    await expect(input).toHaveValue('123');
  }}
>
  {#snippet template()}
    <div class="flex flex-col gap-4">
      {@render code({ name: 'Empty' })}
      {@render code({ name: 'Filled', value: '123456' })}
      {@render code({ name: 'In error', value: '123456', invalid: true })}
      {@render code({ name: 'Disabled', value: '123', disabled: true })}
    </div>
  {/snippet}
</Story>
