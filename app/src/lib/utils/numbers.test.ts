import { expect, it } from 'vitest';
import { clamp, formatCompactNumber, formatNumber, formatPercent, ratioOf } from './numbers.ts';

// French separates with no-break spaces: a narrow one in a number, a wide one before "%" and "k".
it.each([
  ['a number', formatNumber, 12345.6, '12,345.6', '12\u202f345,6'],
  ['a compact number', formatCompactNumber, 12345, '12K', '12\u00a0k'],
  ['a percentage', formatPercent, 0.854, '85%', '85\u00a0%'],
] as const)('writes %s as the language does', (_, format, value, english, french) => {
  expect(format(value, 'en')).toBe(english);
  expect(format(value, 'fr')).toBe(french);
});

it('gives the share of a total, even an empty one', () => {
  expect(ratioOf(3, 4)).toBe(0.75);
  expect(ratioOf(0, 0)).toBe(0);
});

it('keeps a number between two limits', () => {
  expect([-1, 5, 11].map((value) => clamp(value, 0, 10))).toEqual([0, 5, 10]);
});
