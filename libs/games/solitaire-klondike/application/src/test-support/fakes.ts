import assert from 'node:assert/strict';

import type { Nullish } from '@card-hub/custom-types';
import {
  type Clock,
  DomainEventPublisher,
  UnitOfWork,
} from '@card-hub/domain-driven-design-application';
import type { DomainEvent } from '@card-hub/domain-driven-design-domain';
import { type GameActionEntry, GameActionHistory } from '@card-hub/game-action-history';
import type { PlayerId } from '@card-hub/shared-kernel';
import {
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-hub/solitaire-klondike-domain';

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
  /** The events of the game each time it was saved, which repositories may need to read. */
  readonly eventsOnSave: string[][] = [];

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
    this.eventsOnSave.push(game.getEvents().map(event => event.type));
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

/** Written to by hand: the repository here keeps no history. */
class InMemoryHistory extends GameActionHistory {
  readonly entries = new Map<string, GameActionEntry[]>();

  async append(sessionId: string, entry: GameActionEntry): Promise<void> {
    this.entries.set(sessionId, [...(this.entries.get(sessionId) ?? []), entry]);
  }

  async last(sessionId: string, count: number): Promise<GameActionEntry[]> {
    return (this.entries.get(sessionId) ?? []).slice(-count);
  }

  async removeLast(sessionId: string): Promise<void> {
    this.entries.get(sessionId)?.pop();
  }

  async clear(sessionId: string): Promise<void> {
    this.entries.delete(sessionId);
  }
}

export function createContext(...stored: SolitaireKlondikePrimitives[]) {
  const games = new Map(stored.map(game => [game.id, game]));
  const uow = new InMemoryUnitOfWork(games);
  const repository = new InMemoryRepository(games, uow);
  const eventPublisher = new SpyEventPublisher(uow);
  const clock: Clock = { now: () => NOW };
  const history = new InMemoryHistory();

  return {
    games,
    repository,
    eventPublisher,
    history,
    dependencies: [repository, eventPublisher, uow, clock] as const,
  };
}
