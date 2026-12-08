import type { Suit } from '@card-games/playing-cards';
import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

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
