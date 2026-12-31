/** `Object.keys`, which keeps the type of the keys. */
export const keysOf = <TKey extends string>(record: Record<TKey, unknown>) => Object.keys(record) as TKey[];

/** `Object.entries`, which keeps the type of the keys. */
export const entriesOf = <TKey extends string, TValue>(record: Record<TKey, TValue>) =>
  Object.entries(record) as [TKey, TValue][];

/** The same keys, with each value transformed. */
export const mapValues = <TKey extends string, TValue, TResult>(
  record: Record<TKey, TValue>,
  transform: (value: TValue, key: TKey) => TResult,
) => Object.fromEntries(entriesOf(record).map(([key, value]) => [key, transform(value, key)])) as Record<TKey, TResult>;

/** For `filter`: drops `null` and `undefined`, and keeps `0`, `false` and an empty text. */
export const isPresent = <T>(value: T): value is NonNullable<T> => value !== null && value !== undefined;

/** The first item of each key, in the order of the list. Without `keyOf`, compares the items themselves. */
export const unique = <T>(items: readonly T[], keyOf: (item: T) => unknown = (item) => item): T[] => {
  const seen = new Set<unknown>();
  return items.filter((item) => {
    const key = keyOf(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

/** To find an item by its key without searching the list each time. The last item of a key wins. */
export const indexBy = <T, TKey>(items: readonly T[], keyOf: (item: T) => TKey): Map<TKey, T> =>
  new Map(items.map((item) => [keyOf(item), item]));

/** A new list without `item` when it was there, or with it at the end: a choice checked or unchecked. */
export const toggle = <T>(items: readonly T[], item: T): T[] =>
  items.includes(item) ? items.filter((one) => one !== item) : [...items, item];
