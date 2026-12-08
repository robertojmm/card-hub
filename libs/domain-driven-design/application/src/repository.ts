import type { AggregateRoot, EntityId } from '@card-games/domain-driven-design-domain';

export abstract class Repository<Aggregate extends AggregateRoot<EntityId>> {
  abstract save(aggregate: Aggregate): Promise<void>;
}
