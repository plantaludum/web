import { expect, it } from 'vitest';
import {
  findLabel,
  sortOptions,
  toOptions,
  toOptionsBy,
  withEmptyOption,
  type Labels,
  type Option,
} from './options.ts';

const labels: Labels<'maple' | 'alder'> = { maple: () => 'Érable', alder: () => 'Aulne' };

it('makes the options of an enumeration, in its order and with the type of its values', () => {
  const options: Option<'maple' | 'alder'>[] = toOptions(labels);

  expect(options).toEqual([
    { value: 'maple', label: 'Érable' },
    { value: 'alder', label: 'Aulne' },
  ]);
});

it('makes the options of a list', () => {
  const species = [{ id: 7, name: 'Bellis perennis' }];

  expect(
    toOptionsBy(
      species,
      ({ id }) => String(id),
      ({ name }) => name,
    ),
  ).toEqual([{ value: '7', label: 'Bellis perennis' }]);
});

it('puts an empty option first', () => {
  expect(withEmptyOption(toOptions(labels), 'Any').map(({ value }) => value)).toEqual(['', 'maple', 'alder']);
});

it('sorts options by label', () => {
  expect(sortOptions(toOptions(labels), 'fr').map(({ label }) => label)).toEqual(['Aulne', 'Érable']);
});

it('finds the label of a value', () => {
  expect(findLabel(toOptions(labels), 'alder')).toBe('Aulne');
  expect(findLabel(toOptions(labels), 'oak')).toBeUndefined();
});
