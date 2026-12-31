<script lang="ts">
  import { m } from '#lib/paraglide/messages.js';
  import { toOptions, type Labels } from '#lib/utils/options.ts';
  import { Combobox } from '@plantaludum/ui/combobox';
  import { createAppForm } from '../create-app-form.svelte.ts';
  import Form from '../components/Form.svelte';
  import FormError from '../components/FormError.svelte';
  import FormProvider from '../components/FormProvider.svelte';
  import { referenceFormSchema, type ReferenceFormValue, type SubmitResult } from './reference-form.ts';
  import SubmitButton from '../components/SubmitButton.svelte';

  let { submit }: { submit: (value: ReferenceFormValue) => Promise<SubmitResult> } = $props();

  const types: Labels<ReferenceFormValue['type']> = {
    improvement: m.reference_form_type_improvement,
    idea: m.reference_form_type_idea,
    bug: m.reference_form_type_bug,
    other: m.reference_form_type_other,
  };

  const areas: Labels<Exclude<ReferenceFormValue['area'], ''>> = {
    home: m.reference_form_area_home,
    quizzes: m.reference_form_area_quizzes,
    species: m.reference_form_area_species,
  };

  const form = createAppForm({
    schema: referenceFormSchema,
    defaultValues: { type: 'idea', title: '', area: '', message: '', contactAllowed: false, detailsAttached: true },
    submit: (value) => submit(value),
  });
</script>

<FormProvider {form}>
  <Form class="w-full max-w-md text-left">
    <FormError />
    <form.SelectField
      name="type"
      label={m.reference_form_type_label()}
      options={toOptions(types)}
    />
    <form.TextField
      name="title"
      label={m.reference_form_title_label()}
      description={m.reference_form_title_description()}
      autocomplete="off"
    />
    <form.FormField
      name="area"
      label={m.reference_form_area_label()}
    >
      {#snippet control(attributes, field)}
        <Combobox
          {...attributes}
          options={toOptions(areas)}
          placeholder={m.reference_form_area_placeholder()}
          value={field.state.value}
          onValueChange={(value: string) => field.handleChange(value)}
        />
      {/snippet}
    </form.FormField>
    <form.TextareaField
      name="message"
      label={m.reference_form_message_label()}
      rows={4}
    />
    <form.CheckboxField
      name="contactAllowed"
      label={m.reference_form_contact_label()}
    />
    <form.SwitchField
      name="detailsAttached"
      label={m.reference_form_details_label()}
      description={m.reference_form_details_description()}
    />
    <SubmitButton class="self-start">
      {m.reference_form_submit()}
    </SubmitButton>
  </Form>
</FormProvider>
