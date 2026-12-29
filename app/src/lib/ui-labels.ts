import type { Locale } from '#lib/paraglide/runtime.js';
import type { Labels } from '@plantaludum/ui/labels';
import { en } from '@plantaludum/ui/labels/en';
import { fr } from '@plantaludum/ui/labels/fr';

/** The texts of the components of `@plantaludum/ui`. A language of the app without a set fails `check`. */
export const uiLabels: Record<Locale, Labels> = { en, fr };
