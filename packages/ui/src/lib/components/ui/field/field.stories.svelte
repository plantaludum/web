<script
  module
  lang="ts"
>
  import { expect } from 'storybook/test';
  import preview from '../../../../../.storybook/preview.js';
  import { Checkbox } from '../checkbox/index.js';
  import { Input } from '../input/index.js';
  import * as RadioGroup from '../radio-group/index.js';
  import { Switch } from '../switch/index.js';
  import * as Field from './index.js';

  const { Story } = preview.meta({ title: 'Forms/Field', component: Field.Field });
</script>

<Story
  name="Default"
  play={async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Name of the plant' })).toHaveAccessibleDescription(
      'Common or scientific name.',
    );
  }}
>
  {#snippet template()}
    <Field.Field class="max-w-xs">
      <Field.Label for="field-name">Name of the plant</Field.Label>
      <Input
        id="field-name"
        placeholder="Search a plant"
        aria-describedby="field-name-help"
      />
      <Field.Description id="field-name-help">Common or scientific name.</Field.Description>
    </Field.Field>
  {/snippet}
</Story>

<Story
  name="In error"
  play={async ({ canvas }) => {
    const input = canvas.getByRole('textbox', { name: 'Name of the plant' });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(/not in the reference/);
    await expect(canvas.getByRole('alert').querySelector('svg')).toBeVisible();
  }}
>
  {#snippet template()}
    <Field.Field
      class="max-w-xs"
      data-invalid={true}
    >
      <Field.Label for="field-error">Name of the plant</Field.Label>
      <Input
        id="field-error"
        value="Bellis perennis"
        aria-invalid="true"
        aria-describedby="field-error-help field-error-message"
      />
      <Field.Description id="field-error-help">Common or scientific name.</Field.Description>
      <Field.Error
        id="field-error-message"
        errors={[{ message: 'This plant is not in the reference.' }]}
      />
    </Field.Field>
  {/snippet}
</Story>

<Story name="Several errors">
  {#snippet template()}
    <Field.Field
      class="max-w-xs"
      data-invalid={true}
    >
      <Field.Label for="field-errors">Password</Field.Label>
      <Input
        id="field-errors"
        type="password"
        aria-invalid="true"
        aria-describedby="field-errors-message"
      />
      <Field.Error
        id="field-errors-message"
        errors={[{ message: 'At least 12 characters.' }, { message: 'At least one digit.' }]}
      />
    </Field.Field>
  {/snippet}
</Story>

<Story name="Horizontal">
  {#snippet template()}
    <Field.Group class="max-w-sm">
      <Field.Field orientation="horizontal">
        <Checkbox
          id="field-check"
          checked
        />
        <Field.Label for="field-check">Show the scientific names</Field.Label>
      </Field.Field>
      <Field.Field orientation="horizontal">
        <Field.Content>
          <Field.Label for="field-switch">Daily reminder</Field.Label>
          <Field.Description id="field-switch-help">A quiz every morning.</Field.Description>
        </Field.Content>
        <Switch
          id="field-switch"
          aria-describedby="field-switch-help"
        />
      </Field.Field>
      <Field.Field
        orientation="horizontal"
        data-disabled={true}
      >
        <Checkbox
          id="field-check-disabled"
          disabled
        />
        <Field.Label for="field-check-disabled">Not available</Field.Label>
      </Field.Field>
    </Field.Group>
  {/snippet}
</Story>

<Story name="Set and separator">
  {#snippet template()}
    <Field.Set class="max-w-sm">
      <Field.Legend>Account</Field.Legend>
      <Field.Description>What the other players see.</Field.Description>
      <Field.Group>
        <Field.Field>
          <Field.Label for="field-nickname">Nickname</Field.Label>
          <Input id="field-nickname" />
        </Field.Field>
        <Field.Separator>or</Field.Separator>
        <Field.Field>
          <Field.Label for="field-email">Email</Field.Label>
          <Input
            id="field-email"
            type="email"
          />
        </Field.Field>
        <Field.Separator />
      </Field.Group>
    </Field.Set>
  {/snippet}
</Story>

<Story name="Choice card">
  {#snippet template()}
    <Field.Set class="max-w-sm">
      <Field.Legend id="field-level">Level</Field.Legend>
      <RadioGroup.Root
        value="beginner"
        aria-labelledby="field-level"
      >
        {#each [['beginner', 'Beginner', 'The plants of the towns.'], ['expert', 'Expert', 'Every plant of the reference.']] as const as [value, title, text] (value)}
          <Field.Label for="field-level-{value}">
            <Field.Field orientation="horizontal">
              <Field.Content>
                <Field.Title id="field-level-{value}-title">{title}</Field.Title>
                <Field.Description id="field-level-{value}-text">{text}</Field.Description>
              </Field.Content>
              <RadioGroup.Item
                {value}
                id="field-level-{value}"
                aria-labelledby="field-level-{value}-title"
                aria-describedby="field-level-{value}-text"
              />
            </Field.Field>
          </Field.Label>
        {/each}
      </RadioGroup.Root>
    </Field.Set>
  {/snippet}
</Story>
