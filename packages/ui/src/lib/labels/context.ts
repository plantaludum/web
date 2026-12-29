import { getContext, setContext } from 'svelte';
import { en } from './en.js';
import type { Labels } from './types.js';

export interface LabelsContext {
  readonly labels: Labels;
  /** The BCP 47 tag of the language, for the components that format dates and numbers. */
  readonly locale: string;
}

const key = Symbol('labels');

const fallback: LabelsContext = { labels: en, locale: 'en' };

export const setLabels = (context: LabelsContext) => setContext(key, context);

/** The texts of the closest `LabelsProvider`, or the English ones without a provider. */
export const useLabels = (): LabelsContext => getContext<LabelsContext | undefined>(key) ?? fallback;
