<script
  lang="ts"
  module
>
  import * as z from 'zod';

  const schema = z.object({
    name: z.string().trim().min(3, 'Write a longer name.'),
    city: z.string().trim().min(3, 'Write a longer city.'),
    notes: z.string(),
    season: z.enum(['spring', 'autumn']),
    agreed: z.boolean(),
    alerts: z.boolean(),
  });

  export type TestValue = z.output<typeof schema>;
</script>

<script lang="ts">
  import { createAppForm } from '../create-app-form.svelte.ts';
  import Form from '../components/Form.svelte';
  import FormError from '../components/FormError.svelte';
  import FormProvider from '../components/FormProvider.svelte';
  import SubmitButton from '../components/SubmitButton.svelte';
  import type { SubmitResult } from '../types.ts';

  let {
    submit,
    label = 'Test form',
    withError = true,
  }: {
    submit: (value: TestValue) => Promise<SubmitResult<TestValue>>;
    label?: string;
    /** Whether the form holds a `FormError`. */
    withError?: boolean;
  } = $props();

  const form = createAppForm({
    schema,
    defaultValues: { name: 'Linnaeus', city: 'Uppsala', notes: '', season: 'spring', agreed: false, alerts: true },
    submit: (value) => submit(value),
  });

  export const getState = () => form.state;
</script>

<FormProvider {form}>
  <Form aria-label={label}>
    {#if withError}
      <FormError />
    {/if}
    <form.TextField
      name="name"
      label="Name"
      description="As on your profile."
      autocomplete="name"
      placeholder="Carl"
    />
    <form.TextField
      name="city"
      label="City"
    />
    <form.TextareaField
      name="notes"
      label="Notes"
      rows={5}
      placeholder="Anything else"
    />
    <form.SelectField
      name="season"
      label="Season"
      options={[
        { value: 'spring', label: 'Spring' },
        { value: 'autumn', label: 'Autumn' },
      ]}
    />
    <form.CheckboxField
      name="agreed"
      label="I agree"
      description="You can change your mind."
    />
    <form.SwitchField
      name="alerts"
      label="Alerts"
    />
    <SubmitButton>Send</SubmitButton>
  </Form>
</FormProvider>
