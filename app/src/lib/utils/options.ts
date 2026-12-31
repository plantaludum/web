import { getLocale, type Locale } from '#lib/paraglide/runtime.js';
import { entriesOf } from './collections.ts';
import { sortByText } from './text.ts';

/** A choice of a select or of a combobox. */
export type Option<TValue extends string = string> = { value: TValue; label: string };

/**
 * The label of each value of an enumeration. A value without a label does not compile. The labels
 * are the functions of Paraglide, so that each one is read in the language of the page.
 */
export type Labels<TValue extends string> = Record<TValue, () => string>;

/** The options of an enumeration, in the order of its labels. */
export const toOptions = <TValue extends string>(labels: Labels<TValue>): Option<TValue>[] =>
  entriesOf(labels).map(([value, label]) => ({ value, label: label() }));

/** The options of a list, such as an answer of the API. */
export const toOptionsBy = <T, TValue extends string>(
  items: readonly T[],
  valueOf: (item: T) => TValue,
  labelOf: (item: T) => string,
): Option<TValue>[] => items.map((item) => ({ value: valueOf(item), label: labelOf(item) }));

/** Adds a first option whose value is empty, for a choice that is not required. */
export const withEmptyOption = <TValue extends string>(
  options: readonly Option<TValue>[],
  label: string,
): Option<TValue | ''>[] => [{ value: '', label }, ...options];

/** A copy sorted by label, in the alphabetical order of the language. */
export const sortOptions = <TValue extends string>(
  options: readonly Option<TValue>[],
  locale: Locale = getLocale(),
): Option<TValue>[] => sortByText(options, ({ label }) => label, locale);

/** The label of a value, or `undefined` when no option has it. */
export const findLabel = (options: readonly Option[], value: string): string | undefined =>
  options.find((option) => option.value === value)?.label;
