import type { TemporaryStore } from '@card-hub/temporary-store';

import { type GameActionEntry, GameActionHistory } from './game-action-history';

export class TemporaryStoreGameActionHistory extends GameActionHistory {
  constructor(
    private readonly store: TemporaryStore,
    private readonly ttlInSeconds: number,
  ) {
    super();
  }

  async append(sessionId: string, entry: GameActionEntry): Promise<void> {
    await this.store.pushToList(createKey(sessionId), entry, this.ttlInSeconds);
  }

  last(sessionId: string, count: number): Promise<GameActionEntry[]> {
    return this.store.lastOfList<GameActionEntry>(createKey(sessionId), count);
  }

  async removeLast(sessionId: string): Promise<void> {
    await this.store.popFromList(createKey(sessionId));
  }

  async clear(sessionId: string): Promise<void> {
    await this.store.delete(createKey(sessionId));
  }
}

function createKey(sessionId: string): string {
  return `game-action-history:${sessionId}`;
}
