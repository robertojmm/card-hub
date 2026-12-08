import type { Suit } from '@card-hub/playing-cards';
import type { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export interface MoveFoundationToColumnInput extends GameActionInput {
  suit: Suit;
  columnIndex: number;
}

export class MoveFoundationToColumnUseCase extends GameActionUseCase<MoveFoundationToColumnInput> {
  protected performAction(game: SolitaireKlondike, input: MoveFoundationToColumnInput): void {
    game.moveFoundationToColumn(input.suit, input.columnIndex);
  }
}
