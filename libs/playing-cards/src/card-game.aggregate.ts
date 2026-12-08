import { AggregateRoot, DomainEvent, Uuid } from '@card-games/domain-driven-design-domain';

export abstract class CardGame<Event extends DomainEvent = DomainEvent> extends AggregateRoot<
  Uuid,
  Event
> {}
