import type { ZodType } from 'zod';
import { guestDatabase, type StoredRecord } from './database.ts';

/** A record of a guest store, as its feature reads it. */
export interface GuestRecord<T> {
  id: number;
  value: T;
}

export interface GuestStoreDefinition<T> {
  /** Name of the store, unique in the app. Never change it: the records already written carry it. */
  name: string;
  /** Version of the shape of a value. Raise it when `schema` changes, and give `upgrade`. */
  version: number;
  /** Shape of a value. A record that does not match it is deleted when it is read. */
  schema: ZodType<T>;
  /** Makes a value written by an earlier version a value of this one. */
  upgrade?: (value: unknown, version: number) => unknown;
  /**
   * Sends records to the account of the signed-in user, through a remote `command`, and resolves
   * with the ids of the records the server accepted. The others stay in the browser and are sent
   * again at the next page load. Called by join.ts, never by the feature.
   */
  join: (records: GuestRecord<T>[]) => Promise<number[]>;
}

/** What a feature keeps for a guest in the browser. */
export interface GuestStore<T> {
  readonly definition: GuestStoreDefinition<T>;
  /** Adds a record, and resolves with its id. */
  add: (value: T) => Promise<number>;
  /** Replaces the value of a record. Rejects when the guest has no such record. */
  put: (id: number, value: T) => Promise<void>;
  get: (id: number) => Promise<T | undefined>;
  /** The records of the guest, in the order they were added. */
  all: () => Promise<GuestRecord<T>[]>;
  delete: (id: number) => Promise<void>;
}

/** The value of a stored record in the current version of its store, or nothing when it has none. */
export const valueOf = <T>(
  definition: Pick<GuestStoreDefinition<T>, 'version' | 'schema' | 'upgrade'>,
  stored: StoredRecord,
): T | undefined => {
  const value =
    stored.version === definition.version ? stored.value : definition.upgrade?.(stored.value, stored.version);
  const parsed = definition.schema.safeParse(value);
  return parsed.success ? parsed.data : undefined;
};

/**
 * Declares the store of a feature. Add the store to stores.ts too, so that its records join the
 * account at sign-in.
 */
export const defineGuestStore = <T>(definition: GuestStoreDefinition<T>): GuestStore<T> => {
  // A record on its way to an account belongs to that account: a guest neither reads nor changes it.
  const ofTheGuest = (stored: StoredRecord | undefined): stored is StoredRecord =>
    stored !== undefined && stored.store === definition.name && stored.account === undefined;

  return {
    definition,

    add: async (value) => {
      const record = { store: definition.name, version: definition.version, value: definition.schema.parse(value) };
      // The database gives the id of a record that has none.
      return (await guestDatabase()).add('records', record as StoredRecord);
    },

    put: async (id, value) => {
      const transaction = (await guestDatabase()).transaction('records', 'readwrite');
      if (!ofTheGuest(await transaction.store.get(id))) {
        transaction.abort();
        await transaction.done.catch(() => undefined);
        throw new Error(`The guest store ${definition.name} has no record ${id}.`);
      }
      await transaction.store.put({
        id,
        store: definition.name,
        version: definition.version,
        value: definition.schema.parse(value),
      });
      await transaction.done;
    },

    get: async (id) => {
      const stored = await (await guestDatabase()).get('records', id);
      return ofTheGuest(stored) ? valueOf(definition, stored) : undefined;
    },

    all: async () => {
      const transaction = (await guestDatabase()).transaction('records', 'readwrite');
      const records: GuestRecord<T>[] = [];
      for (const stored of await transaction.store.index('store').getAll(definition.name)) {
        if (!ofTheGuest(stored)) continue;
        const value = valueOf(definition, stored);
        if (value === undefined) await transaction.store.delete(stored.id);
        else records.push({ id: stored.id, value });
      }
      await transaction.done;
      return records;
    },

    delete: async (id) => {
      const transaction = (await guestDatabase()).transaction('records', 'readwrite');
      if (ofTheGuest(await transaction.store.get(id))) await transaction.store.delete(id);
      await transaction.done;
    },
  };
};
