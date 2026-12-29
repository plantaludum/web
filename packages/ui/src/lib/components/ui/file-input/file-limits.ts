import type { LabelsContext } from '#lib/labels/context.js';
import type { FileLimits } from './types.js';

const isAccepted = ({ name, type }: File, accept: string) => {
  const rules = accept
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean);
  return (
    rules.length === 0 ||
    rules.some((rule) => {
      if (rule.startsWith('.')) return name.toLowerCase().endsWith(rule);
      if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
      return type === rule;
    })
  );
};

export const formatSize = (bytes: number, locale: string) => {
  const [value, unit] = bytes < 1_000_000 ? [Math.ceil(bytes / 1000), 'kilobyte'] : [bytes / 1_000_000, 'megabyte'];
  return new Intl.NumberFormat(locale, { style: 'unit', unit, maximumFractionDigits: 1 }).format(value);
};

/** Why a file is refused, in the language of the page, or undefined when it is accepted. */
export const refusalOf = (
  file: File,
  { accept = '', maxSize = Infinity }: FileLimits,
  { labels, locale }: LabelsContext,
): string | undefined => {
  if (!isAccepted(file, accept)) return labels.fileTypeRefused;
  if (file.size > maxSize) return labels.fileTooLarge(formatSize(maxSize, locale));
  return undefined;
};
