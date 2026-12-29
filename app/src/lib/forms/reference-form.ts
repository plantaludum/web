import { m } from '#lib/paraglide/messages.js';
import { SubmitFeedbackDtoIn } from '@plantaludum/api-sdk/schemas';
import * as z from 'zod';

const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

/**
 * The schema of the reference form. The browser validates with it before it submits, and the
 * remote `command` that receives the value validates with it again.
 *
 * It starts from the schema of the API body, and adds the limits that the OpenAPI document only
 * states in a description. The messages are functions, so that each one is read in the language of
 * the page at the time of the validation.
 */
export const referenceFormSchema = SubmitFeedbackDtoIn.pick({ type: true }).extend({
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, { error: () => m.reference_form_message_too_short({ min: MESSAGE_MIN }) })
    .max(MESSAGE_MAX, { error: () => m.reference_form_message_too_long({ max: MESSAGE_MAX }) }),
});

export type ReferenceFormInput = z.input<typeof referenceFormSchema>;
export type ReferenceFormValue = z.output<typeof referenceFormSchema>;

/** What a submit function returns: nothing on success, or the errors the server found, by field. */
export type SubmitResult = void | { fieldErrors: Partial<Record<keyof ReferenceFormValue, string>> };
