import { Module } from '@nestjs/common';

import { DomainEventPublisher, UnitOfWork } from '@card-games/domain-driven-design-application';

import { DemoDomainEventPublisher } from './demo-domain-event-publisher';
import { DemoUnitOfWork } from './demo-unit-of-work';

@Module({
  providers: [
    { provide: UnitOfWork, useClass: DemoUnitOfWork },
    { provide: DomainEventPublisher, useClass: DemoDomainEventPublisher },
  ],
  exports: [UnitOfWork, DomainEventPublisher],
})
export class DemoModeModule {}
