<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { Button } from '@plantaludum/ui';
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

  const messageOf = (error: unknown): string =>
    typeof error === 'string' ? error : ((error as { message?: string } | undefined)?.message ?? '');
</script>

<form
  novalidate
  class="flex w-full max-w-md flex-col gap-4 text-left"
  onsubmit={(event) => {
    event.preventDefault();
    form.handleSubmit();
  }}
>
  <form.Field name="type">
    {#snippet children(field)}
      <label class="flex flex-col gap-1">
        <span class="text-sm font-medium">{m.reference_form_type_label()}</span>
        <select
          name={field.name}
          value={field.state.value}
          onblur={field.handleBlur}
          onchange={(event) => field.handleChange(event.currentTarget.value as ReferenceFormValue['type'])}
          class="border-input bg-background rounded-lg border px-2.5 py-1.5"
        >
          {#each Object.entries(types) as [value, label] (value)}
            <option {value}>{label()}</option>
          {/each}
        </select>
      </label>
    {/snippet}
  </form.Field>

  <form.Field name="message">
    {#snippet children(field)}
      {const errors = $derived(field.state.meta.errors.map(messageOf).filter(Boolean))}
      {const errorId = $derived(`${field.name}-error`)}
      <div class="flex flex-col gap-1">
        <label
          for={field.name}
          class="text-sm font-medium"
        >
          {m.reference_form_message_label()}
        </label>
        <textarea
          id={field.name}
          name={field.name}
          rows="4"
          value={field.state.value}
          onblur={field.handleBlur}
          oninput={(event) => field.handleChange(event.currentTarget.value)}
          aria-invalid={errors.length > 0}
          aria-describedby={errors.length > 0 ? errorId : undefined}
          class="border-input bg-background aria-invalid:border-destructive rounded-lg border px-2.5 py-1.5"></textarea>
        {#if errors.length > 0}
          <p
            id={errorId}
            class="text-destructive text-sm"
          >
            {errors.join(' ')}
          </p>
        {/if}
      </div>
    {/snippet}
  </form.Field>

  <Button
    type="submit"
    class="self-start"
  >
    {m.reference_form_submit()}
  </Button>
</form>
