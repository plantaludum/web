import { guestDatabase, guestDatabaseExists, type GuestDatabase } from './database.ts';
import { valueOf, type GuestRecord } from './store.ts';
import { guestStores, type AnyGuestStore } from './stores.ts';

const LOCK = 'plantaludum-guest-join';

/**
 * Marks the records of `store` that have no mark with `account`, and resolves with every record
 * marked for it. The mark is written before anything is sent: if the user signs out, or another
 * account signs in, before the server accepted a record, the record is neither shown to the guest
 * nor sent for the other account.
 */
const recordsOf = async (database: GuestDatabase, store: AnyGuestStore, account: string) => {
  const transaction = database.transaction('records', 'readwrite');
  const records: GuestRecord<unknown>[] = [];
  for (const stored of await transaction.store.index('store').getAll(store.definition.name)) {
    if (stored.account !== undefined && stored.account !== account) continue;
    const value = valueOf(store.definition, stored);
    if (value === undefined) {
      await transaction.store.delete(stored.id);
      continue;
    }
    if (stored.account === undefined) await transaction.store.put({ ...stored, account });
    records.push({ id: stored.id, value });
  }
  await transaction.done;
  return records;
};

const joinStore = async (database: GuestDatabase, store: AnyGuestStore, account: string): Promise<void> => {
  const records = await recordsOf(database, store, account);
  if (records.length === 0) return;
  const sent = new Set(records.map(({ id }) => id));
  // The values were checked against the schema of the store, whose type only the store knows.
  const accepted = await store.definition.join(records as GuestRecord<never>[]);
  const transaction = database.transaction('records', 'readwrite');
  // An id the store did not send is ignored: a join removes its own records only.
  for (const id of accepted) if (sent.has(id)) await transaction.store.delete(id);
  await transaction.done;
};

/**
 * Sends what the visitor made as a guest to the account `account`, which is signed in. The layout
 * calls it at each page load of a signed-in user. A record leaves the browser once the server
 * accepted it; a record that failed stays, and is sent again at the next page load.
 *
 * It never rejects: a failure is logged, and leaves the records where they are.
 */
export const joinGuestData = async (account: string, stores: readonly AnyGuestStore[] = guestStores): Promise<void> => {
  try {
    if (!(await guestDatabaseExists())) return;
    const database = await guestDatabase();
    if ((await database.count('records')) === 0) return;
    // Two tabs of one browser load at the same time: one sends, the other waits and finds nothing.
    await navigator.locks.request(LOCK, async () => {
      for (const store of stores) {
        try {
          await joinStore(database, store, account);
        } catch (error) {
          console.error(`The guest data of ${store.definition.name} did not join the account.`, error);
        }
      }
    });
  } catch (error) {
    console.error('The guest data could not be read.', error);
  }
};
