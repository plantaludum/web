import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { deleteGuestDatabase, GUEST_DATABASE, guestDatabase } from './database.ts';
import { joinGuestData } from './join.ts';
import { defineGuestStore, type GuestRecord } from './store.ts';

interface Game {
  quiz: string;
  score: number;
}

/** What the server of a test received, and which records it accepts. */
let received: { account: string; games: Game[] }[];
let account: string;
let accepts: (game: Game) => boolean;

const games = defineGuestStore<Game>({
  name: 'test-games',
  version: 1,
  schema: z.object({ quiz: z.string(), score: z.number() }),
  join: async (records) => {
    received.push({ account, games: records.map(({ value }) => value) });
    return records.filter(({ value }) => accepts(value)).map(({ id }) => id);
  },
});

const notes = defineGuestStore<string>({
  name: 'test-notes',
  version: 1,
  schema: z.string(),
  join: async (records) => records.map(({ id }) => id),
});

const signInAs = async (id: string): Promise<void> => {
  account = id;
  await joinGuestData(id, [games, notes]);
};

const values = <T>(records: GuestRecord<T>[]): T[] => records.map(({ value }) => value);
const oak: Game = { quiz: 'oaks', score: 7 };
const fern: Game = { quiz: 'ferns', score: 3 };
const moss: Game = { quiz: 'mosses', score: 9 };

beforeEach(async () => {
  await deleteGuestDatabase();
  received = [];
  account = '';
  accepts = () => true;
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe('guest store', () => {
  it('keeps the records of a guest, in the order they were added', async () => {
    const first = await games.add(oak);
    const second = await games.add(fern);

    expect(await games.all()).toEqual([
      { id: first, value: oak },
      { id: second, value: fern },
    ]);
    expect(await games.get(second)).toEqual(fern);
  });

  it('keeps them in the IndexedDB of the browser, across a reload', async () => {
    await games.add(oak);

    // What a reload does: the page loses its connection, and the database stays.
    (await guestDatabase()).close();
    expect((await indexedDB.databases()).map(({ name }) => name)).toContain(GUEST_DATABASE);
    const reopened = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(GUEST_DATABASE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('The database did not open.'));
    });
    const stored = await new Promise<unknown[]>((resolve) => {
      const request = reopened.transaction('records').objectStore('records').getAll();
      request.onsuccess = () => resolve(request.result);
    });
    reopened.close();

    expect(stored).toEqual([{ id: 1, store: 'test-games', version: 1, value: oak }]);
  });

  it('replaces and deletes a record', async () => {
    const id = await games.add(oak);
    await games.add(fern);

    await games.put(id, { ...oak, score: 10 });
    expect(await games.get(id)).toEqual({ quiz: 'oaks', score: 10 });

    await games.delete(id);
    expect(await games.get(id)).toBeUndefined();
    expect(values(await games.all())).toEqual([fern]);
  });

  it('refuses a value that does not have the shape of the store', async () => {
    await expect(games.add({ quiz: 'oaks' } as Game)).rejects.toThrow();
    expect(await games.all()).toEqual([]);
  });

  it('separates the stores of two features', async () => {
    const game = await games.add(oak);
    const note = await notes.add('a note');

    expect(values(await games.all())).toEqual([oak]);
    expect(values(await notes.all())).toEqual(['a note']);
    expect(await notes.get(game)).toBeUndefined();
    await notes.delete(game);
    await expect(notes.put(game, 'another note')).rejects.toThrow();
    expect(await games.get(game)).toEqual(oak);
    expect(await notes.get(note)).toBe('a note');
  });

  it('reads a record of an earlier version through the upgrade of the store, and deletes one it cannot read', async () => {
    await games.add(oak);
    await games.add(fern);
    const upgraded = defineGuestStore<Game & { played: number }>({
      name: 'test-games',
      version: 2,
      schema: z.object({ quiz: z.string(), score: z.number(), played: z.number() }),
      upgrade: (value, version) =>
        version === 1 && (value as Game).quiz === 'oaks' ? { ...(value as Game), played: 1 } : value,
      join: async () => [],
    });

    expect(values(await upgraded.all())).toEqual([{ ...oak, played: 1 }]);
    expect(await (await guestDatabase()).count('records')).toBe(1);
  });
});

describe('join at sign-in', () => {
  it('sends the records of the guest to the account, and removes those the server accepted', async () => {
    await games.add(oak);
    await games.add(fern);
    await notes.add('a note');

    await signInAs('account-a');

    expect(received).toEqual([{ account: 'account-a', games: [oak, fern] }]);
    expect(await (await guestDatabase()).count('records')).toBe(0);
  });

  it('keeps the records the server did not accept, and sends them again at the next page load', async () => {
    await games.add(oak);
    await games.add(fern);
    await games.add(moss);
    accepts = (game) => game.quiz !== 'ferns';

    await signInAs('account-a');

    expect(received).toEqual([{ account: 'account-a', games: [oak, fern, moss] }]);
    expect(await (await guestDatabase()).count('records')).toBe(1);

    accepts = () => true;
    await signInAs('account-a');

    expect(received[1]).toEqual({ account: 'account-a', games: [fern] });
    expect(await (await guestDatabase()).count('records')).toBe(0);
  });

  it('keeps every record when the request fails, and logs the failure', async () => {
    await games.add(oak);
    await notes.add('a note');
    accepts = () => {
      throw new Error('The server did not answer.');
    };

    await expect(signInAs('account-a')).resolves.toBeUndefined();

    expect(console.error).toHaveBeenCalledOnce();
    const database = await guestDatabase();
    expect(await database.getAll('records')).toEqual([
      { id: 1, store: 'test-games', version: 1, value: oak, account: 'account-a' },
    ]);
  });

  it('makes no request when the guest kept nothing, and creates no database', async () => {
    await signInAs('account-a');

    expect(received).toEqual([]);
    expect((await indexedDB.databases()).map(({ name }) => name)).not.toContain(GUEST_DATABASE);
  });

  it('makes no request for a store without a record', async () => {
    await notes.add('a note');

    await signInAs('account-a');

    expect(received).toEqual([]);
  });

  it('sends each record once when two tabs load at the same time', async () => {
    await games.add(oak);
    account = 'account-a';

    await Promise.all([joinGuestData('account-a', [games]), joinGuestData('account-a', [games])]);

    expect(received).toEqual([{ account: 'account-a', games: [oak] }]);
  });

  it('removes only the records it sent, whatever the server answers', async () => {
    await games.add(oak);
    const note = await notes.add('a note');
    const careless = defineGuestStore<Game>({ ...games.definition, join: async () => [note, 999] });

    await joinGuestData('account-a', [careless]);

    expect(await notes.get(note)).toBe('a note');
    expect(await (await guestDatabase()).count('records')).toBe(2);
  });
});

describe('account switch', () => {
  /** Account A signed in with a game the server did not accept, then signed out. */
  const leftBehindByA = async (): Promise<void> => {
    await games.add(oak);
    accepts = () => false;
    await signInAs('account-a');
    received = [];
    accepts = () => true;
  };

  it('shows a guest none of the records on their way to an account', async () => {
    await leftBehindByA();

    expect(await games.all()).toEqual([]);
    expect(await games.get(1)).toBeUndefined();
    await games.delete(1);
    await expect(games.put(1, fern)).rejects.toThrow();
    expect(await (await guestDatabase()).get('records', 1)).toMatchObject({ value: oak, account: 'account-a' });
  });

  it('sends them neither for another account, nor with what the next guest made', async () => {
    await leftBehindByA();
    await games.add(fern);

    await signInAs('account-b');

    expect(received).toEqual([{ account: 'account-b', games: [fern] }]);
    expect(await (await guestDatabase()).getAll('records')).toEqual([
      { id: 1, store: 'test-games', version: 1, value: oak, account: 'account-a' },
    ]);
  });

  it('sends them when their account signs in again', async () => {
    await leftBehindByA();
    await signInAs('account-b');

    await signInAs('account-a');

    expect(received).toEqual([{ account: 'account-a', games: [oak] }]);
    expect(await (await guestDatabase()).count('records')).toBe(0);
  });
});
