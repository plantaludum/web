import { overwriteGetLocale } from '#lib/paraglide/runtime.js';
import { expect, it, onTestFinished } from 'vitest';
import { capitalize, includesText, joinList, normalizeText, sortByText } from './text.ts';

it('compares texts without case, accents, ligatures or typographic apostrophes', () => {
  expect(normalizeText(' Œillet d’Inde ')).toBe("oeillet d'inde");
  expect(normalizeText('Pâquerette')).toBe('paquerette');
});

it.each([
  ['Pâquerette', 'PAQ', true],
  ['Œillet', 'oeil', true],
  ['Coquelicot', '', true],
  ['Coquelicot', 'rose', false],
])('searches in "%s" for "%s": %s', (text, search, found) => {
  expect(includesText(text, search)).toBe(found);
});

it('sorts in the order of the language, without changing the list', () => {
  const names = ['Zinnia', 'érable', 'Quiz 10', 'Quiz 2', 'Aulne'];

  expect(sortByText(names, (name) => name, 'fr')).toEqual(['Aulne', 'érable', 'Quiz 2', 'Quiz 10', 'Zinnia']);
  expect(names[0]).toBe('Zinnia');
});

it('joins a list as the language does', () => {
  const plants = ['a', 'b', 'c'];

  expect(joinList(plants, 'conjunction', 'en')).toBe('a, b, and c');
  expect(joinList(plants, 'conjunction', 'fr')).toBe('a, b et c');
  expect(joinList(plants, 'disjunction', 'fr')).toBe('a, b ou c');
});

it('uses the language of the page by default', () => {
  overwriteGetLocale(() => 'fr');
  onTestFinished(() => overwriteGetLocale(() => 'en'));

  expect(joinList(['a', 'b'])).toBe('a et b');
});

it('changes the first letter only', () => {
  expect(capitalize('chêne de Hongrie', 'fr')).toBe('Chêne de Hongrie');
  expect(capitalize('érable', 'fr')).toBe('Érable');
  expect(capitalize('', 'fr')).toBe('');
});
