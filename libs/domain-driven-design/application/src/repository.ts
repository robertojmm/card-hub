import type { AggregateRoot, EntityId } from '@card-hub/domain-driven-design-domain';

export abstract class Repository<Aggregate extends AggregateRoot<EntityId>> {
  abstract save(aggregate: Aggregate): Promise<void>;
}
