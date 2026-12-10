import type { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

/** Sends every card left to the foundations, once nothing is face down nor left to draw. */
export class FinishGameUseCase extends GameActionUseCase {
  protected performAction(game: SolitaireKlondike, _input: GameActionInput, now: Date): void {
    game.finish(now);
  }
}
