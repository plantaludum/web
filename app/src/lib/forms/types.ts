import type { AnyFieldApi, DeepKeys } from '@tanstack/svelte-form';
import type { Component, Snippet } from 'svelte';

/** What a submit function returns: nothing on success, or the errors to show, already translated. */
export type SubmitResult<TValue> = void | {
  fieldErrors?: Partial<Record<DeepKeys<TValue>, string>>;
  /** An error that belongs to no field. */
  formError?: string;
};

/** What the components of the layer use of the form that `createAppForm` returns. */
export type ProvidedForm = {
  state: { isSubmitting: boolean; errorMap: { onSubmit?: unknown } };
  setErrorMap(errorMap: { onSubmit: { fields: Record<string, never> } }): void;
  handleSubmit: () => Promise<void>;
  Field: Component<{ name: string; children: Snippet<[AnyFieldApi]> }>;
  Subscribe: Component<{ selector: (state: { isSubmitting: boolean }) => boolean; children: Snippet<[boolean]> }>;
};

/** The props that every field has. `createAppForm` narrows `name` to the fields of its schema. */
export type FieldProps = {
  name: string;
  label: string;
  description?: string;
};

/** What `FormField` gives to its control, to spread on it. */
export type ControlAttributes = {
  id: string;
  name: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
  onblur: () => void;
};

/** The attributes of a native control that a ready-made field passes through: all but those it sets. */
export type PassedAttributes<TAttributes> = Omit<
  TAttributes,
  keyof ControlAttributes | 'form' | 'value' | 'oninput' | 'onchange' | 'children'
>;
