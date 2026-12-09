import type { Nullish } from '@card-hub/custom-types';
import { Query } from '@card-hub/domain-driven-design-application';
import { PlayerId } from '@card-hub/shared-kernel';

import { type GameView, toGameView } from '../game-view';
import type { SolitaireKlondikeRepository } from '../solitaire-klondike.repository';

export interface GetGameInProgressInput {
  playerId: string;
}

export class GetGameInProgressQuery extends Query<GetGameInProgressInput, Nullish<GameView>> {
  constructor(private readonly repository: SolitaireKlondikeRepository) {
    super();
  }

  async execute(input: GetGameInProgressInput): Promise<Nullish<GameView>> {
    const game = await this.repository.findInProgressByPlayerId(
      PlayerId.fromString(input.playerId),
    );

    return game && toGameView(game);
  }
}
