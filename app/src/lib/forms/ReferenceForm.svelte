<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { Button } from '@plantaludum/ui/button';
  import * as Field from '@plantaludum/ui/field';
  import * as NativeSelect from '@plantaludum/ui/native-select';
  import { Textarea } from '@plantaludum/ui/textarea';
  import { createForm } from '@tanstack/svelte-form';
  import {
    referenceFormSchema,
    type ReferenceFormInput,
    type ReferenceFormValue,
    type SubmitResult,
  } from './reference-form.ts';

  let { submit }: { submit: (value: ReferenceFormValue) => Promise<SubmitResult> } = $props();

  const types = {
    improvement: m.reference_form_type_improvement,
    idea: m.reference_form_type_idea,
    bug: m.reference_form_type_bug,
    other: m.reference_form_type_other,
  } satisfies Record<ReferenceFormValue['type'], () => string>;

  const defaultValues: ReferenceFormInput = { type: 'idea', message: '' };

  const form = createForm(() => ({
    defaultValues,
    validators: { onSubmit: referenceFormSchema },
    onSubmit: async ({ value, formApi }) => {
      const result = await submit(referenceFormSchema.parse(value));
      if (result) {
        formApi.setErrorMap({ onSubmit: { fields: result.fieldErrors } });
      }
    },
  }));

  // A schema gives objects, and the submit function gives texts.
  const toFieldError = (error: unknown) =>
    typeof error === 'string' ? { message: error } : (error as { message?: string } | undefined);
</script>

<form
  novalidate
  class="w-full max-w-md text-left"
  onsubmit={(event) => {
    event.preventDefault();
    form.handleSubmit();
  }}
>
  <Field.Group>
    <form.Field name="type">
      {#snippet children(field)}
        <Field.Field>
          <Field.Label for={field.name}>{m.reference_form_type_label()}</Field.Label>
          <NativeSelect.Root
            id={field.name}
            name={field.name}
            class="w-full"
            value={field.state.value}
            onblur={field.handleBlur}
            onchange={(event) => field.handleChange(event.currentTarget.value as ReferenceFormValue['type'])}
          >
            {#each Object.entries(types) as [value, label] (value)}
              <NativeSelect.Option {value}>{label()}</NativeSelect.Option>
            {/each}
          </NativeSelect.Root>
        </Field.Field>
      {/snippet}
    </form.Field>

    <form.Field name="message">
      {#snippet children(field)}
        {const errors = $derived(field.state.meta.errors.map(toFieldError).filter((error) => error?.message))}
        {const invalid = $derived(errors.length > 0)}
        {const errorId = $derived(`${field.name}-error`)}
        <Field.Field data-invalid={invalid}>
          <Field.Label for={field.name}>{m.reference_form_message_label()}</Field.Label>
          <Textarea
            id={field.name}
            name={field.name}
            rows={4}
            value={field.state.value}
            onblur={field.handleBlur}
            oninput={(event) => field.handleChange(event.currentTarget.value)}
            aria-invalid={invalid}
            aria-describedby={invalid ? errorId : undefined}
          />
          <Field.Error
            id={errorId}
            {errors}
          />
        </Field.Field>
      {/snippet}
    </form.Field>

    <Button
      type="submit"
      class="self-start"
    >
      {m.reference_form_submit()}
    </Button>
  </Field.Group>
</form>
