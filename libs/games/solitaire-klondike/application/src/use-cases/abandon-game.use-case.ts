import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export class AbandonGameUseCase extends GameActionUseCase {
  protected performAction(game: SolitaireKlondike, _input: GameActionInput, now: Date): void {
    game.abandon(now);
  }
}
