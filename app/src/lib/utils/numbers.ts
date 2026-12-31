import { getLocale, type Locale } from '#lib/paraglide/runtime.js';

/** "12,345.6" in English, "12 345,6" in French. */
export const formatNumber = (value: number, locale: Locale = getLocale()): string =>
  new Intl.NumberFormat(locale).format(value);

/** For a tight space: "12K" in English, "12 k" in French. */
export const formatCompactNumber = (value: number, locale: Locale = getLocale()): string =>
  new Intl.NumberFormat(locale, { notation: 'compact' }).format(value);

/** From a ratio, rounded to a whole percentage: 0.854 gives "85%" in English, "85 %" in French. */
export const formatPercent = (ratio: number, locale: Locale = getLocale()): string =>
  new Intl.NumberFormat(locale, { style: 'percent' }).format(ratio);

/** The share of `part` in `total`, and 0 when there is nothing to share. */
export const ratioOf = (part: number, total: number): number => (total === 0 ? 0 : part / total);

export const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);
