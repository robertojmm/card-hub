import type { Provider } from '@nestjs/common';

import {
  Clock,
  DomainEventPublisher,
  UnitOfWork,
} from '@card-hub/domain-driven-design-application';
import { GameActionHistory } from '@card-hub/game-action-history';
import {
  AbandonGameUseCase,
  DrawFromStockUseCase,
  FinishGameUseCase,
  GetGameInProgressQuery,
  MoveColumnToColumnUseCase,
  MoveColumnToFoundationUseCase,
  MoveFoundationToColumnUseCase,
  MoveWasteToColumnUseCase,
  MoveWasteToFoundationUseCase,
  RecycleWasteUseCase,
  RestartGameUseCase,
  SolitaireKlondikeRepository,
  StartGameUseCase,
  UndoMoveUseCase,
} from '@card-hub/solitaire-klondike-application';

const WRITE_USE_CASES = [
  StartGameUseCase,
  AbandonGameUseCase,
  DrawFromStockUseCase,
  RecycleWasteUseCase,
  MoveWasteToColumnUseCase,
  MoveWasteToFoundationUseCase,
  MoveColumnToColumnUseCase,
  MoveColumnToFoundationUseCase,
  MoveFoundationToColumnUseCase,
  RestartGameUseCase,
  FinishGameUseCase,
];

export const USE_CASES: Provider[] = [
  ...WRITE_USE_CASES.map(UseCase => ({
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
    provide: UndoMoveUseCase,
    useFactory: (
      repository: SolitaireKlondikeRepository,
      eventPublisher: DomainEventPublisher,
      uow: UnitOfWork,
      clock: Clock,
      history: GameActionHistory,
    ) => new UndoMoveUseCase(repository, eventPublisher, uow, clock, history),
    inject: [
      SolitaireKlondikeRepository,
      DomainEventPublisher,
      UnitOfWork,
      Clock,
      GameActionHistory,
    ],
  },
  {
    provide: GetGameInProgressQuery,
    useFactory: (repository: SolitaireKlondikeRepository) => new GetGameInProgressQuery(repository),
    inject: [SolitaireKlondikeRepository],
  },
];
