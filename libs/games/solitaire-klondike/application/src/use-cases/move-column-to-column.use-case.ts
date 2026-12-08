import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export interface MoveColumnToColumnInput extends GameActionInput {
  fromColumnIndex: number;
  toColumnIndex: number;
  amount?: number;
}

export class MoveColumnToColumnUseCase extends GameActionUseCase<MoveColumnToColumnInput> {
  protected performAction(game: SolitaireKlondike, input: MoveColumnToColumnInput): void {
    game.moveColumnToColumn(input.fromColumnIndex, input.toColumnIndex, input.amount);
  }
}
