import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export interface MoveColumnToFoundationInput extends GameActionInput {
  columnIndex: number;
}

export class MoveColumnToFoundationUseCase extends GameActionUseCase<MoveColumnToFoundationInput> {
  protected performAction(
    game: SolitaireKlondike,
    input: MoveColumnToFoundationInput,
    now: Date,
  ): void {
    game.moveColumnToFoundation(input.columnIndex, now);
  }
}
