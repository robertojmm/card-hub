import { Module, type Provider } from '@nestjs/common';

import type { Database } from '@card-games/database';
import {
  Clock,
  DomainEventPublisher,
  UnitOfWork,
} from '@card-games/domain-driven-design-application';
import { InProcessDomainEventPublisherModule } from '@card-games/in-process-domain-event-publisher';
import { KyselyUnitOfWork, KyselyUnitOfWorkModule } from '@card-games/kysely-unit-of-work';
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
import { SystemClockModule } from '@card-games/system-clock';

import { SolitaireKlondikeController } from './http/solitaire-klondike.controller';
import { KyselySolitaireKlondikeRepository } from './kysely-solitaire-klondike.repository';

const REPOSITORY: Provider = {
  provide: SolitaireKlondikeRepository,
  useFactory: (uow: KyselyUnitOfWork<Database>) => new KyselySolitaireKlondikeRepository(uow),
  inject: [KyselyUnitOfWork],
};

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

const USE_CASES: Provider[] = [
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

@Module({
  imports: [KyselyUnitOfWorkModule, InProcessDomainEventPublisherModule, SystemClockModule],
  controllers: [SolitaireKlondikeController],
  providers: [REPOSITORY, ...USE_CASES],
  exports: [...COMMANDS, GetGameInProgressUseCase],
})
export class SolitaireKlondikeModule {}
