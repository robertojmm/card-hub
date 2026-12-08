import type { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { GameActionUseCase } from './game-action.use-case';

export class DrawFromStockUseCase extends GameActionUseCase {
  protected performAction(game: SolitaireKlondike): void {
    game.drawFromStock();
  }
}
