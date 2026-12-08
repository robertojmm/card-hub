import { Module, type Provider } from '@nestjs/common';

import type { Database } from '@card-hub/database';
import { InProcessDomainEventPublisherModule } from '@card-hub/in-process-domain-event-publisher';
import { KyselyUnitOfWork, KyselyUnitOfWorkModule } from '@card-hub/kysely-unit-of-work';
import { SolitaireKlondikeRepository } from '@card-hub/solitaire-klondike-application';
import { SystemClockModule } from '@card-hub/system-clock';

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
