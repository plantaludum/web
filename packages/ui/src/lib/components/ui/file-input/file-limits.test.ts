import { expect, it } from 'vitest';
import { en } from '#lib/labels/en.js';
import { fr } from '#lib/labels/fr.js';
import { formatSize, refusalOf } from './file-limits.js';

const text = { labels: en, locale: 'en' };
const file = (name: string, type: string, size = 1) => new File([new Uint8Array(size)], name, { type });

it.each([
  ['.pdf', file('Sheet.PDF', ''), true],
  ['.pdf,.doc', file('sheet.txt', 'text/plain'), false],
  ['image/*', file('leaf.png', 'image/png'), true],
  ['image/*', file('sheet.pdf', 'application/pdf'), false],
  ['image/png, application/pdf', file('sheet.pdf', 'application/pdf'), true],
  ['image/*', file('leaf', ''), false],
  [undefined, file('leaf', ''), true],
])('applies the accepted types %s', (accept, one, accepted) => {
  expect(refusalOf(one, { accept }, text)).toBe(accepted ? undefined : en.fileTypeRefused);
});

it('refuses a file over the limit only, and says the limit in the language', () => {
  const limits = { maxSize: 5_000_000 };
  expect(refusalOf(file('a', '', 5_000_000), limits, text)).toBeUndefined();
  expect(refusalOf(file('a', '', 5_000_001), limits, text)).toBe('The file is larger than 5 MB');
  expect(refusalOf(file('a', '', 5_000_001), limits, { labels: fr, locale: 'fr' })).toMatch(
    /^Le fichier dépasse 5\sMo$/,
  );
});

it.each([
  [0, '0 kB'],
  [12, '1 kB'],
  [363_000, '363 kB'],
  [999_999, '1,000 kB'],
  [1_250_000, '1.3 MB'],
])('writes the size of %i bytes', (bytes, expected) => {
  expect(formatSize(bytes, 'en')).toBe(expected);
});
