import { m } from '#lib/paraglide/messages.js';
import { createForm, revalidateLogic, type DeepKeys, type DeepKeysOfType } from '@tanstack/svelte-form';
import type { Component, ComponentProps } from 'svelte';
import type * as z from 'zod';
import CheckboxField from './fields/CheckboxField.svelte';
import FormField from './fields/FormField.svelte';
import SelectField from './fields/SelectField.svelte';
import SwitchField from './fields/SwitchField.svelte';
import TextareaField from './fields/TextareaField.svelte';
import TextField from './fields/TextField.svelte';
import type { FieldProps, SubmitResult } from './types.ts';

type AppFormOptions<TInput, TOutput> = {
  schema: z.ZodType<TOutput, TInput>;
  defaultValues: NoInfer<TInput>;
  submit: (value: TOutput) => Promise<SubmitResult<TOutput>>;
};

type WithName<TProps extends FieldProps, TName extends string> = Component<Omit<TProps, 'name'> & { name: TName }>;

/**
 * The fields, whose `name` accepts only a field of the schema with the right type of value. A field
 * gets its form from the context, which has no type of its own to check a name against.
 */
type AppFields<TInput> = {
  FormField: WithName<ComponentProps<typeof FormField>, DeepKeys<TInput>>;
  TextField: WithName<ComponentProps<typeof TextField>, DeepKeysOfType<TInput, string>>;
  TextareaField: WithName<ComponentProps<typeof TextareaField>, DeepKeysOfType<TInput, string>>;
  SelectField: WithName<ComponentProps<typeof SelectField>, DeepKeysOfType<TInput, string>>;
  CheckboxField: WithName<ComponentProps<typeof CheckboxField>, DeepKeysOfType<TInput, boolean>>;
  SwitchField: WithName<ComponentProps<typeof SwitchField>, DeepKeysOfType<TInput, boolean>>;
};

/**
 * Creates a form that validates with `schema`, gives the parsed value to `submit`, and shows the
 * errors that `submit` returns. Call it while a component is created, give the form to a
 * `FormProvider`, and write its fields with `form.TextField` and the others. Never call
 * `form.handleSubmit()`: `FormProvider` first clears the errors of the previous submission, which
 * would block the next one.
 */
export function createAppForm<TInput, TOutput>({ schema, defaultValues, submit }: AppFormOptions<TInput, TOutput>) {
  const send = async (value: TOutput): Promise<SubmitResult<TOutput>> => {
    try {
      return await submit(value);
    } catch {
      return { formError: m.form_unexpected_error() };
    }
  };

  const fields: AppFields<TInput> = {
    FormField,
    TextField,
    TextareaField,
    SelectField,
    CheckboxField,
    SwitchField,
  };

  const form = createForm(() => ({
    defaultValues: defaultValues as TInput,
    // Validates at the submission, then at each change. An `onSubmit` validator would drop the error
    // of a field as soon as the field changes or loses the focus, even if its value is still refused.
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    onSubmit: async ({ value, formApi }) => {
      const result = await send(schema.parse(value));
      if (result) {
        formApi.setErrorMap({ onSubmit: { form: result.formError, fields: result.fieldErrors ?? {} } });
      }
    },
  }));

  return Object.assign(form, fields);
}
