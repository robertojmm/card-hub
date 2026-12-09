import { LRUCache } from 'lru-cache';

import type { Nullish } from '@card-hub/custom-types';

import { TemporaryStore } from './temporary-store';

const MAX_VALUES = 100;

export class InMemoryTemporaryStore extends TemporaryStore {
  private readonly values: LRUCache<string, string>;

  constructor(maxValues = MAX_VALUES) {
    super();
    this.values = new LRUCache({ max: maxValues });
  }

  async get<Value>(key: string): Promise<Nullish<Value>> {
    const value = this.values.get(key);

    return value === undefined ? undefined : JSON.parse(value);
  }

  async set(key: string, value: unknown, ttlInSeconds: number): Promise<void> {
    this.values.set(key, JSON.stringify(value), { ttl: ttlInSeconds * 1000 });
  }

  async increment(key: string, ttlInSeconds: number): Promise<number> {
    const count = Number(this.values.get(key) ?? 0) + 1;

    this.values.set(key, JSON.stringify(count), { ttl: ttlInSeconds * 1000, noUpdateTTL: true });

    return count;
  }

  async delete(key: string): Promise<void> {
    this.values.delete(key);
  }
}
