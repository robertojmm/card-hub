import type { Nullish } from '@card-games/custom-types';
import type { PlayerId } from '@card-games/shared-kernel';
import { SolitaireKlondikeRepository } from '@card-games/solitaire-klondike-application';
import {
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-games/solitaire-klondike-domain';
import type { TemporaryStore } from '@card-games/temporary-store';

const ONE_HOUR = 60 * 60;

export class DemoSolitaireKlondikeRepository extends SolitaireKlondikeRepository {
  constructor(private readonly store: TemporaryStore) {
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
      await this.store.set(key, primitives, ONE_HOUR);
    } else {
      await this.store.delete(key);
    }
  }
}

function createKey(playerId: string): string {
  return `demo:solitaire-klondike:${playerId}`;
}
