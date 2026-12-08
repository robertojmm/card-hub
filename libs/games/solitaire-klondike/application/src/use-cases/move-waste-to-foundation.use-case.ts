import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export class MoveWasteToFoundationUseCase extends GameActionUseCase {
  protected performAction(game: SolitaireKlondike, _input: GameActionInput, now: Date): void {
    game.moveWasteToFoundation(now);
  }
}
