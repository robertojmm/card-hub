import type { Nullish } from '@card-games/custom-types';

/** Keeps JSON values until they expire. */
export abstract class TemporaryStore {
  abstract get<Value>(key: string): Promise<Nullish<Value>>;
  abstract set(key: string, value: unknown, ttlInSeconds: number): Promise<void>;
  abstract delete(key: string): Promise<void>;
}
