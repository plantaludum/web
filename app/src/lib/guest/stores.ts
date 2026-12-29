import type { GuestRecord, GuestStore, GuestStoreDefinition } from './store.ts';

/** A guest store whatever its values, as the join reads it: only the store knows their type. */
export interface AnyGuestStore {
  readonly definition: Omit<GuestStoreDefinition<unknown>, 'join'> & {
    join: (records: GuestRecord<never>[]) => Promise<number[]>;
  };
}

/**
 * Every guest store of the app. The join at sign-in sends the records of these stores only: a
 * feature adds its store here when it declares it.
 */
export const guestStores: readonly AnyGuestStore[] = [] satisfies GuestStore<never>[];
