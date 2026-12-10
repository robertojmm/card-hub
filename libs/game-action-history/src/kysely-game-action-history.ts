import { sql } from 'kysely';

import type { Database } from '@card-hub/database';
import type { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';

import { type GameActionEntry, GameActionHistory } from './game-action-history';

export class KyselyGameActionHistory extends GameActionHistory {
  constructor(private readonly uow: KyselyUnitOfWork<Database>) {
    super();
  }

  async append(sessionId: string, entry: GameActionEntry): Promise<void> {
    await this.uow.db
      .insertInto('gameActionHistory')
      .values(({ selectFrom }) => ({
        gameSessionId: sessionId,
        sequence: selectFrom('gameActionHistory')
          .select(sql<number>`coalesce(max(${sql.ref('sequence')}), 0) + 1`.as('next'))
          .where('gameSessionId', '=', sessionId),
        events: JSON.stringify(entry.events),
        stateAfter: JSON.stringify(entry.stateAfter),
      }))
      .execute();
  }

  async last(sessionId: string, count: number): Promise<GameActionEntry[]> {
    if (count <= 0) {
      return [];
    }

    const rows = await this.uow.db
      .selectFrom('gameActionHistory')
      .select(['events', 'stateAfter'])
      .where('gameSessionId', '=', sessionId)
      .orderBy('sequence', 'desc')
      .limit(count)
      .execute();

    return rows.reverse().map(row => ({
      events: row.events as GameActionEntry['events'],
      stateAfter: row.stateAfter,
    }));
  }

  async removeLast(sessionId: string): Promise<void> {
    await this.uow.db
      .deleteFrom('gameActionHistory')
      .where(({ eb, selectFrom }) =>
        eb(
          'id',
          '=',
          selectFrom('gameActionHistory')
            .select('id')
            .where('gameSessionId', '=', sessionId)
            .orderBy('sequence', 'desc')
            .limit(1),
        ),
      )
      .execute();
  }

  async clear(sessionId: string): Promise<void> {
    await this.uow.db
      .deleteFrom('gameActionHistory')
      .where('gameSessionId', '=', sessionId)
      .execute();
  }
}
