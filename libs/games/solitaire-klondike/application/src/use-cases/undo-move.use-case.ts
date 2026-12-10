import type {
  Clock,
  DomainEventPublisher,
  UnitOfWork,
} from '@card-hub/domain-driven-design-application';
import type { GameActionHistory } from '@card-hub/game-action-history';
import {
  IllegalMoveException,
  type SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-hub/solitaire-klondike-domain';

import type { SolitaireKlondikeRepository } from '../solitaire-klondike.repository';
import { type GameActionInput, GameActionUseCase } from './game-action.use-case';

export class UndoMoveUseCase extends GameActionUseCase {
  constructor(
    repository: SolitaireKlondikeRepository,
    eventPublisher: DomainEventPublisher,
    uow: UnitOfWork,
    clock: Clock,
    private readonly history: GameActionHistory,
  ) {
    super(repository, eventPublisher, uow, clock);
  }

  protected async performAction(
    game: SolitaireKlondike,
    _input: GameActionInput,
    now: Date,
  ): Promise<void> {
    if (!game.canUndo()) {
      throw new IllegalMoveException('There is no move to undo');
    }

    const entries = await this.history.last(game.id.toPrimitives(), 2);
    const previous = entries.length === 2 ? entries[0] : undefined;

    if (!previous) {
      // Played before undoing existed: how it was is unknown.
      throw new IllegalMoveException('The game before the last move is unknown');
    }

    game.undo(previous.stateAfter as SolitaireKlondikePrimitives, now);
  }
}
