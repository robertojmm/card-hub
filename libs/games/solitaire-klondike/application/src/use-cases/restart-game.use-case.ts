import type { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

/** Deals the same cards again, once the game in progress has come to a dead end. */
export class RestartGameUseCase extends GameActionUseCase {
  protected performAction(game: SolitaireKlondike, _input: GameActionInput, now: Date): void {
    game.restart(now);
  }
}
