import { DomainEventPublisher } from '@card-games/domain-driven-design-application';

/** Nobody has to know about demo games, so it publishes nothing. */
export class DemoDomainEventPublisher extends DomainEventPublisher {
  async publish(): Promise<void> {}
}
