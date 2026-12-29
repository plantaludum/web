import type { DateValue } from '@internationalized/date';
import type { AriaAttributes } from 'svelte/elements';

export type DatePickerFieldProps = Pick<
  AriaAttributes,
  'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid'
> & {
  /** The id that the `for` of a label points to. */
  id?: string;
  disabled?: boolean;
  class?: string;
  /** The focus leaves the field, its button and its calendar. */
  onblur?: (event: FocusEvent) => void;
};

/**
 * The calendar refuses a date outside of these limits. A visitor can still type one: the field is
 * then in error, and the value is given all the same, for the form to say what is wrong.
 */
export interface DateLimits {
  minValue?: DateValue;
  maxValue?: DateValue;
  isDateUnavailable?: (date: DateValue) => boolean;
}
