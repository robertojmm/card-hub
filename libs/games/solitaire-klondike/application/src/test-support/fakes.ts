import assert from 'node:assert/strict';

import type { Nullish } from '@card-games/custom-types';
import {
  type Clock,
  DomainEventPublisher,
  UnitOfWork,
} from '@card-games/domain-driven-design-application';
import type { DomainEvent } from '@card-games/domain-driven-design-domain';
import type { PlayerId } from '@card-games/shared-kernel';
import {
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-games/solitaire-klondike-domain';

import { SolitaireKlondikeRepository } from '../solitaire-klondike.repository';
import { NOW } from './games';

class InMemoryUnitOfWork extends UnitOfWork {
  active = false;

  constructor(private readonly games: Map<string, SolitaireKlondikePrimitives>) {
    super();
  }

  async run<Result>(work: () => Promise<Result>): Promise<Result> {
    const backup = [...this.games];
    this.active = true;

    try {
      return await work();
    } catch (error) {
      this.games.clear();
      for (const [id, game] of backup) {
        this.games.set(id, game);
      }
      throw error;
    } finally {
      this.active = false;
    }
  }

  assertActive() {
    assert.ok(this.active, 'must be done within a transaction');
  }
}

class InMemoryRepository extends SolitaireKlondikeRepository {
  constructor(
    private readonly games: Map<string, SolitaireKlondikePrimitives>,
    private readonly uow: InMemoryUnitOfWork,
  ) {
    super();
  }

  async findInProgressByPlayerId(playerId: PlayerId): Promise<Nullish<SolitaireKlondike>> {
    return [...this.games.values()]
      .map(primitives => SolitaireKlondike.fromPrimitives(primitives))
      .find(game => game.status === 'in-progress' && game.playerId.isEqualTo(playerId));
  }

  async save(game: SolitaireKlondike): Promise<void> {
    this.uow.assertActive();
    this.games.set(game.id.toPrimitives(), game.toPrimitives());
  }
}

class SpyEventPublisher extends DomainEventPublisher {
  readonly published: DomainEvent[] = [];
  error: Nullish<Error>;

  constructor(private readonly uow: InMemoryUnitOfWork) {
    super();
  }

  async publish(events: readonly DomainEvent[]): Promise<void> {
    this.uow.assertActive();

    if (this.error) {
      throw this.error;
    }

    this.published.push(...events);
  }

  get types(): string[] {
    return this.published.map(event => event.type.replace('games.solitaire-klondike.', ''));
  }
}

export function createContext(...stored: SolitaireKlondikePrimitives[]) {
  const games = new Map(stored.map(game => [game.id, game]));
  const uow = new InMemoryUnitOfWork(games);
  const repository = new InMemoryRepository(games, uow);
  const eventPublisher = new SpyEventPublisher(uow);
  const clock: Clock = { now: () => NOW };

  return {
    games,
    repository,
    eventPublisher,
    dependencies: [repository, eventPublisher, uow, clock] as const,
  };
}
