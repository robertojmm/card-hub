import type { Nullish } from '@card-hub/custom-types';

/** Keeps JSON values until they expire. */
export abstract class TemporaryStore {
  abstract get<Value>(key: string): Promise<Nullish<Value>>;
  abstract set(key: string, value: unknown, ttlInSeconds: number): Promise<void>;
  abstract delete(key: string): Promise<void>;

  /**
   * Adds one to a counter at once, even among simultaneous requests, and returns the new count.
   *
   * The counter expires once its time is up, counted from when it was created: adding does not extend it.
   */
  abstract increment(key: string, ttlInSeconds: number): Promise<number>;
}
