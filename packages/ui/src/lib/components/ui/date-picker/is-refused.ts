import type { DateValue } from '@internationalized/date';
import type { DateLimits } from './types.js';

export const isRefused = (
  date: DateValue | undefined,
  { minValue, maxValue, isDateUnavailable }: DateLimits,
): boolean =>
  date !== undefined &&
  ((minValue !== undefined && date.compare(minValue) < 0) ||
    (maxValue !== undefined && date.compare(maxValue) > 0) ||
    Boolean(isDateUnavailable?.(date)));
