import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export interface MoveWasteToColumnInput extends GameActionInput {
  columnIndex: number;
}

export class MoveWasteToColumnUseCase extends GameActionUseCase<MoveWasteToColumnInput> {
  protected performAction(game: SolitaireKlondike, input: MoveWasteToColumnInput): void {
    game.moveWasteToColumn(input.columnIndex);
  }
}
