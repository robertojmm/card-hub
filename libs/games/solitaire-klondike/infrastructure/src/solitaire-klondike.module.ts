import { Module, type Provider } from '@nestjs/common';

import type { Database } from '@card-games/database';
import { InProcessDomainEventPublisherModule } from '@card-games/in-process-domain-event-publisher';
import { KyselyUnitOfWork, KyselyUnitOfWorkModule } from '@card-games/kysely-unit-of-work';
import { SolitaireKlondikeRepository } from '@card-games/solitaire-klondike-application';
import { SystemClockModule } from '@card-games/system-clock';

import { SolitaireKlondikeController } from './http/solitaire-klondike.controller';
import { KyselySolitaireKlondikeRepository } from './kysely-solitaire-klondike.repository';
import { USE_CASES } from './use-cases.providers';

const REPOSITORY: Provider = {
  provide: SolitaireKlondikeRepository,
  useFactory: (uow: KyselyUnitOfWork<Database>) => new KyselySolitaireKlondikeRepository(uow),
  inject: [KyselyUnitOfWork],
};

@Module({
  imports: [KyselyUnitOfWorkModule, InProcessDomainEventPublisherModule, SystemClockModule],
  controllers: [SolitaireKlondikeController],
  providers: [REPOSITORY, ...USE_CASES],
  exports: USE_CASES,
})
export class SolitaireKlondikeModule {}
