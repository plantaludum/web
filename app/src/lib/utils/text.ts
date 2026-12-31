import { getLocale, type Locale } from '#lib/paraglide/runtime.js';

/**
 * A text to compare with another: without case, accents, ligatures or typographic apostrophes, so
 * that "oeillet d'inde" is the same as "Œillet d’Inde".
 */
export const normalizeText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replaceAll('œ', 'oe')
    .replaceAll('æ', 'ae')
    .replaceAll('’', "'")
    .trim();

/** Whether `text` contains `search`, compared with `normalizeText`. An empty search matches everything. */
export const includesText = (text: string, search: string): boolean =>
  normalizeText(text).includes(normalizeText(search));

/** A sorted copy, in the alphabetical order of the language, with "Quiz 2" before "Quiz 10". */
export const sortByText = <T>(items: readonly T[], textOf: (item: T) => string, locale: Locale = getLocale()): T[] => {
  const { compare } = new Intl.Collator(locale, { numeric: true });
  return items.toSorted((a, b) => compare(textOf(a), textOf(b)));
};

/** "daisy, poppy, and oak" in English, "pâquerette, coquelicot et chêne" in French. */
export const joinList = (
  items: readonly string[],
  type: 'conjunction' | 'disjunction' = 'conjunction',
  locale: Locale = getLocale(),
): string => new Intl.ListFormat(locale, { type }).format(items);

/** Only the first letter changes, so that "chêne de Hongrie" keeps its proper noun. */
export const capitalize = (text: string, locale: Locale = getLocale()): string => {
  const [first = '', ...rest] = text;
  return first.toLocaleUpperCase(locale) + rest.join('');
};
