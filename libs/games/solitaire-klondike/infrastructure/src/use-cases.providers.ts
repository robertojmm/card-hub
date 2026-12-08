import type { Provider } from '@nestjs/common';

import {
  Clock,
  DomainEventPublisher,
  UnitOfWork,
} from '@card-games/domain-driven-design-application';
import {
  AbandonGameUseCase,
  DrawFromStockUseCase,
  GetGameInProgressUseCase,
  MoveColumnToColumnUseCase,
  MoveColumnToFoundationUseCase,
  MoveFoundationToColumnUseCase,
  MoveWasteToColumnUseCase,
  MoveWasteToFoundationUseCase,
  RecycleWasteUseCase,
  SolitaireKlondikeRepository,
  StartGameUseCase,
} from '@card-games/solitaire-klondike-application';

const COMMANDS = [
  StartGameUseCase,
  AbandonGameUseCase,
  DrawFromStockUseCase,
  RecycleWasteUseCase,
  MoveWasteToColumnUseCase,
  MoveWasteToFoundationUseCase,
  MoveColumnToColumnUseCase,
  MoveColumnToFoundationUseCase,
  MoveFoundationToColumnUseCase,
];

export const USE_CASES: Provider[] = [
  ...COMMANDS.map(UseCase => ({
    provide: UseCase,
    useFactory: (
      repository: SolitaireKlondikeRepository,
      eventPublisher: DomainEventPublisher,
      uow: UnitOfWork,
      clock: Clock,
    ) => new UseCase(repository, eventPublisher, uow, clock),
    inject: [SolitaireKlondikeRepository, DomainEventPublisher, UnitOfWork, Clock],
  })),
  {
    provide: GetGameInProgressUseCase,
    useFactory: (repository: SolitaireKlondikeRepository) =>
      new GetGameInProgressUseCase(repository),
    inject: [SolitaireKlondikeRepository],
  },
];
