import { m } from '#lib/paraglide/messages.js';
import { SubmitFeedbackDtoIn } from '@plantaludum/api-sdk/schemas';
import * as z from 'zod';
import type { SubmitResult as SubmitResultOf } from '../types.ts';

const TITLE_MAX = 80;
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

/**
 * The schema of the reference form. The browser validates with it before it submits, and the
 * remote `command` that receives the value validates with it again.
 *
 * It starts from the schema of the API body, and adds the limits that the OpenAPI document only
 * states in a description. The API does not know `title`, `area` and `detailsAttached`: they are
 * there to show every kind of field. The messages are functions, so that each one is read in the language of
 * the page at the time of the validation.
 */
export const referenceFormSchema = SubmitFeedbackDtoIn.pick({ type: true, contactAllowed: true }).extend({
  title: z
    .string()
    .trim()
    .max(TITLE_MAX, { error: () => m.reference_form_title_too_long({ max: TITLE_MAX }) }),
  /** The part of the app the feedback is about, empty when the user chooses none. */
  area: z.enum(['', 'home', 'quizzes', 'species']),
  message: z
    .string()
    .trim()
    .min(MESSAGE_MIN, { error: () => m.reference_form_message_too_short({ min: MESSAGE_MIN }) })
    .max(MESSAGE_MAX, { error: () => m.reference_form_message_too_long({ max: MESSAGE_MAX }) }),
  detailsAttached: z.boolean(),
});

export type ReferenceFormValue = z.output<typeof referenceFormSchema>;

export type SubmitResult = SubmitResultOf<ReferenceFormValue>;
