import type { Nullish } from '@card-hub/custom-types';
import type { GameActionHistory } from '@card-hub/game-action-history';
import type { PlayerId } from '@card-hub/shared-kernel';
import { SolitaireKlondikeRepository } from '@card-hub/solitaire-klondike-application';
import {
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-hub/solitaire-klondike-domain';
import type { TemporaryStore } from '@card-hub/temporary-store';

import { recordActionHistory } from './solitaire-klondike-action-history';

/** How long a guest's game is kept since it was last played, and its history too. */
export const DEMO_GAME_TTL = 60 * 60;

export class DemoSolitaireKlondikeRepository extends SolitaireKlondikeRepository {
  constructor(
    private readonly store: TemporaryStore,
    private readonly history: GameActionHistory,
  ) {
    super();
  }

  async findInProgressByPlayerId(playerId: PlayerId): Promise<Nullish<SolitaireKlondike>> {
    const primitives = await this.store.get<SolitaireKlondikePrimitives>(
      createKey(playerId.toPrimitives()),
    );

    return primitives && SolitaireKlondike.fromPrimitives(primitives);
  }

  async save(game: SolitaireKlondike): Promise<void> {
    const primitives = game.toPrimitives();
    const key = createKey(primitives.playerId);

    if (game.status === 'in-progress') {
      await this.store.set(key, primitives, DEMO_GAME_TTL);
    } else {
      await this.store.delete(key);
    }

    await recordActionHistory(game, this.history);
  }
}

function createKey(playerId: string): string {
  return `demo:solitaire-klondike:${playerId}`;
}
