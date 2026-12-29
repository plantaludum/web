import { expect, it } from 'vitest';
import en from '../../messages/en.json' with { type: 'json' };
import fr from '../../messages/fr.json' with { type: 'json' };

const keysOf = (messages: Record<string, string>) =>
  Object.keys(messages)
    .filter((key) => key !== '$schema')
    .sort();

it('has the same message keys in English and in French', () => {
  expect(keysOf(fr)).toEqual(keysOf(en));
});

it('has no empty message', () => {
  const empty = [en, fr].flatMap((messages) =>
    Object.entries(messages)
      .filter(([, text]) => text.trim() === '')
      .map(([key]) => key),
  );

  expect(empty).toEqual([]);
});
