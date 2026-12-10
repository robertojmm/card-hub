import { Module, type Provider } from '@nestjs/common';

import type { Database } from '@card-hub/database';
import { GameActionHistory, KyselyGameActionHistory } from '@card-hub/game-action-history';
import { InProcessDomainEventPublisherModule } from '@card-hub/in-process-domain-event-publisher';
import { KyselyUnitOfWork, KyselyUnitOfWorkModule } from '@card-hub/kysely-unit-of-work';
import {
  GetLeaderboardQuery,
  GetPlayerStatsQuery,
  SolitaireKlondikeReadModel,
  SolitaireKlondikeRepository,
} from '@card-hub/solitaire-klondike-application';
import { SystemClockModule } from '@card-hub/system-clock';

import { SolitaireKlondikeController } from './http/solitaire-klondike.controller';
import { SolitaireKlondikeLeaderboardController } from './http/solitaire-klondike-leaderboard.controller';
import { SolitaireKlondikeStatsController } from './http/solitaire-klondike-stats.controller';
import { KyselySolitaireKlondikeReadModel } from './kysely-solitaire-klondike.read-model';
import { KyselySolitaireKlondikeRepository } from './kysely-solitaire-klondike.repository';
import { USE_CASES } from './use-cases.providers';

const HISTORY: Provider = {
  provide: GameActionHistory,
  useFactory: (uow: KyselyUnitOfWork<Database>) => new KyselyGameActionHistory(uow),
  inject: [KyselyUnitOfWork],
};

const REPOSITORY: Provider = {
  provide: SolitaireKlondikeRepository,
  useFactory: (uow: KyselyUnitOfWork<Database>, history: GameActionHistory) =>
    new KyselySolitaireKlondikeRepository(uow, history),
  inject: [KyselyUnitOfWork, GameActionHistory],
};

const READ_MODEL: Provider = {
  provide: SolitaireKlondikeReadModel,
  useFactory: (uow: KyselyUnitOfWork<Database>) => new KyselySolitaireKlondikeReadModel(uow),
  inject: [KyselyUnitOfWork],
};

// Only for signed-in players: guests' games are kept nowhere they could be read back from.
const READ_MODEL_QUERIES: Provider[] = [GetPlayerStatsQuery, GetLeaderboardQuery].map(Query => ({
  provide: Query,
  useFactory: (readModel: SolitaireKlondikeReadModel) => new Query(readModel),
  inject: [SolitaireKlondikeReadModel],
}));

@Module({
  imports: [KyselyUnitOfWorkModule, InProcessDomainEventPublisherModule, SystemClockModule],
  controllers: [
    SolitaireKlondikeController,
    SolitaireKlondikeStatsController,
    SolitaireKlondikeLeaderboardController,
  ],
  providers: [HISTORY, REPOSITORY, READ_MODEL, ...USE_CASES, ...READ_MODEL_QUERIES],
  exports: USE_CASES,
})
export class SolitaireKlondikeModule {}
