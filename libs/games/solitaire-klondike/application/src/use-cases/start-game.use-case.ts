import {
  type Clock,
  type DomainEventPublisher,
  type UnitOfWork,
  UseCase,
} from '@card-games/domain-driven-design-application';
import { CardFactory } from '@card-games/playing-cards';
import { PlayerId } from '@card-games/shared-kernel';
import { type DrawCount, SolitaireKlondike } from '@card-games/solitaire-klondike-domain';

import { type GameView, toGameView } from '../game-view';
import type { SolitaireKlondikeRepository } from '../solitaire-klondike.repository';

export interface StartGameInput {
  playerId: string;
  drawCount?: DrawCount;
}

export class StartGameUseCase extends UseCase<StartGameInput, GameView> {
  constructor(
    private readonly repository: SolitaireKlondikeRepository,
    private readonly eventPublisher: DomainEventPublisher,
    private readonly uow: UnitOfWork,
    private readonly clock: Clock,
  ) {
    super();
  }

  execute(input: StartGameInput): Promise<GameView> {
    return this.uow.run(async () => {
      const playerId = PlayerId.fromString(input.playerId);
      const now = this.clock.now();

      await this.abandonGameInProgress(playerId, now);

      const game = SolitaireKlondike.initializeGame(CardFactory.createStandardDeck(), {
        playerId,
        now,
        drawCount: input.drawCount,
      });

      await this.save(game);

      return toGameView(game);
    });
  }

  private async abandonGameInProgress(playerId: PlayerId, now: Date): Promise<void> {
    const game = await this.repository.findInProgressByPlayerId(playerId);

    if (game) {
      game.abandon(now);
      await this.save(game);
    }
  }

  private async save(game: SolitaireKlondike): Promise<void> {
    await this.repository.save(game);
    await this.eventPublisher.publish(game.pullEvents());
  }
}
