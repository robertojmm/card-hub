import {
  type Clock,
  type DomainEventPublisher,
  NotFoundException,
  type UnitOfWork,
  UseCase,
} from '@card-hub/domain-driven-design-application';
import { PlayerId } from '@card-hub/shared-kernel';
import type { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { type GameView, toGameView } from '../game-view';
import type { SolitaireKlondikeRepository } from '../solitaire-klondike.repository';

export interface GameActionInput {
  playerId: string;
}

export abstract class GameActionUseCase<
  Input extends GameActionInput = GameActionInput,
> extends UseCase<Input, GameView> {
  constructor(
    private readonly repository: SolitaireKlondikeRepository,
    private readonly eventPublisher: DomainEventPublisher,
    private readonly uow: UnitOfWork,
    private readonly clock: Clock,
  ) {
    super();
  }

  execute(input: Input): Promise<GameView> {
    return this.uow.run(async () => {
      const playerId = PlayerId.fromString(input.playerId);
      const game = await this.repository.findInProgressByPlayerId(playerId);

      if (!game) {
        throw new NotFoundException('Game in progress of player', input.playerId);
      }

      await this.performAction(game, input, this.clock.now());

      await this.repository.save(game);
      await this.eventPublisher.publish(game.pullEvents());

      return toGameView(game);
    });
  }

  protected abstract performAction(
    game: SolitaireKlondike,
    input: Input,
    now: Date,
  ): void | Promise<void>;
}
