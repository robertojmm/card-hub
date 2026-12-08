import type { DomainEvent } from '@card-games/domain-driven-design-domain';

export abstract class DomainEventPublisher {
  abstract publish(events: readonly DomainEvent[]): Promise<void>;
}
