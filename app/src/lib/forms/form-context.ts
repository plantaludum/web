import { createContext } from 'svelte';
import type { ProvidedForm } from './types.ts';

type FormContext = {
  readonly form: ProvidedForm;
  /** The error of the last submission that belongs to no field. */
  readonly error: string | undefined;
  /** Submits the form. Gives `false`, and does nothing, while a submission is in progress. */
  submit: () => Promise<boolean>;
};

/** Read it in a component placed in a `FormProvider`. It throws anywhere else. */
export const [getFormContext, setFormContext] = createContext<FormContext>();
