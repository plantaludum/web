import { deleteDB, openDB, type DBSchema, type IDBPDatabase } from 'idb';

export const GUEST_DATABASE = 'plantaludum-guest';

/** A record as the database keeps it. */
export interface StoredRecord {
  /** Given by the database, in the order the records were added. */
  id: number;
  /** Name of the store of the feature the record belongs to. */
  store: string;
  /** Version of the store that wrote `value`. */
  version: number;
  value: unknown;
  /**
   * Id of the account the record is on its way to. A record with a mark is sent for that account
   * only, and no guest reads it. See join.ts.
   */
  account?: string;
}

interface Schema extends DBSchema {
  records: { key: number; value: StoredRecord; indexes: { store: string } };
}

export type GuestDatabase = IDBPDatabase<Schema>;

let opened: Promise<GuestDatabase> | undefined;

/**
 * The database of the guest data, in the IndexedDB of the browser. The stores of the features
 * share one object store, so that a new feature needs no upgrade of the database.
 */
export const guestDatabase = (): Promise<GuestDatabase> => {
  opened ??= openDB<Schema>(GUEST_DATABASE, 1, {
    upgrade: (database) => {
      const records = database.createObjectStore('records', { keyPath: 'id', autoIncrement: true });
      records.createIndex('store', 'store');
    },
  }).catch((error: unknown) => {
    // A browser can refuse IndexedDB for a while, in private browsing for example.
    opened = undefined;
    throw error;
  });
  return opened;
};

/**
 * Whether the browser has the database. A visitor who never played as a guest has none, and
 * asking this creates none.
 */
export const guestDatabaseExists = async (): Promise<boolean> => {
  if (opened !== undefined) return true;
  // Not in every browser: without it the database is opened, which creates it.
  if (typeof indexedDB.databases !== 'function') return true;
  return (await indexedDB.databases()).some(({ name }) => name === GUEST_DATABASE);
};

/** Deletes the database. For tests. */
export const deleteGuestDatabase = async (): Promise<void> => {
  const database = await opened?.catch(() => undefined);
  database?.close();
  opened = undefined;
  await deleteDB(GUEST_DATABASE);
};
