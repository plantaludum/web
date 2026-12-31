import { expect, it } from 'vitest';
import { entriesOf, indexBy, isPresent, keysOf, mapValues, toggle, unique } from './collections.ts';

const heights = { oak: 30, daisy: 0.1 };

it('gives the keys and the entries of an object with their type', () => {
  const keys: ('oak' | 'daisy')[] = keysOf(heights);
  const entries: ['oak' | 'daisy', number][] = entriesOf(heights);

  expect(keys).toEqual(['oak', 'daisy']);
  expect(entries).toEqual([
    ['oak', 30],
    ['daisy', 0.1],
  ]);
});

it('transforms the values of an object and keeps its keys', () => {
  expect(mapValues(heights, (height, name) => `${name}: ${height} m`)).toEqual({
    oak: 'oak: 30 m',
    daisy: 'daisy: 0.1 m',
  });
});

it('drops null and undefined only', () => {
  const present: (string | number | boolean)[] = ['oak', null, 0, undefined, '', false].filter(isPresent);

  expect(present).toEqual(['oak', 0, '', false]);
});

it('keeps the first of the items that are the same', () => {
  expect(unique(['oak', 'daisy', 'oak'])).toEqual(['oak', 'daisy']);
  expect(
    unique(
      [
        { id: 1, name: 'oak' },
        { id: 1, name: 'chêne' },
        { id: 2, name: 'daisy' },
      ],
      ({ id }) => id,
    ),
  ).toEqual([
    { id: 1, name: 'oak' },
    { id: 2, name: 'daisy' },
  ]);
});

it('finds an item by its key', () => {
  const byId = indexBy([{ id: 1, name: 'oak' }], ({ id }) => id);

  expect(byId.get(1)?.name).toBe('oak');
  expect(byId.get(2)).toBeUndefined();
});

it('adds an item, or removes it, without changing the list', () => {
  const chosen = ['oak'];

  expect(toggle(chosen, 'daisy')).toEqual(['oak', 'daisy']);
  expect(toggle(chosen, 'oak')).toEqual([]);
  expect(chosen).toEqual(['oak']);
});
