import { sql } from 'kysely';

import type { Database } from '@card-hub/database';
import type { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import {
  type BestWin,
  type DrawCountStats,
  type FinishedGameSummary,
  SolitaireKlondikeReadModel,
} from '@card-hub/solitaire-klondike-application';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

const GAME_ID = 'solitaire-klondike';
const FINISHED = ['won', 'abandoned'] as const;

const toMode = (drawCount: DrawCount) => `draw-${drawCount}`;
const toDrawCount = (mode: string) => Number(mode.replace('draw-', '')) as DrawCount;

/** Reads the games where the repository keeps them: in game_session. */
export class KyselySolitaireKlondikeReadModel extends SolitaireKlondikeReadModel {
  constructor(private readonly uow: KyselyUnitOfWork<Database>) {
    super();
  }

  async statsOf(playerId: string): Promise<DrawCountStats[]> {
    const rows = await this.uow.db
      .selectFrom('gameSession')
      .select(eb => [
        'mode',
        eb.fn.countAll<string>().as('played'),
        sql<string>`count(*) filter (where status = 'won')`.as('won'),
        sql<string>`count(*) filter (where status = 'abandoned')`.as('abandoned'),
        sql<number | null>`max(score) filter (where status = 'won')`.as('bestScore'),
        sql<
          string | null
        >`min(extract(epoch from finished_at - started_at)) filter (where status = 'won')`.as(
          'fastestWinInSeconds',
        ),
      ])
      .where('gameId', '=', GAME_ID)
      .where('playerId', '=', playerId)
      .where('status', 'in', FINISHED)
      .groupBy('mode')
      .orderBy('mode')
      .execute();

    return rows.map(row => ({
      drawCount: toDrawCount(row.mode),
      played: Number(row.played),
      won: Number(row.won),
      abandoned: Number(row.abandoned),
      bestScore: row.bestScore ?? undefined,
      fastestWinInSeconds:
        row.fastestWinInSeconds === null ? undefined : Math.round(Number(row.fastestWinInSeconds)),
    }));
  }

  async finishedGamesOf(playerId: string, limit: number): Promise<FinishedGameSummary[]> {
    const rows = await this.uow.db
      .selectFrom('gameSession')
      .select(['id', 'mode', 'status', 'score', 'restarts', 'undos', 'startedAt', 'finishedAt'])
      .where('gameId', '=', GAME_ID)
      .where('playerId', '=', playerId)
      .where('status', 'in', FINISHED)
      .orderBy('finishedAt', 'desc')
      .limit(limit)
      .execute();

    return rows.map(row => ({
      id: row.id,
      drawCount: toDrawCount(row.mode),
      status: row.status as FinishedGameSummary['status'],
      score: row.score,
      restarts: row.restarts,
      undos: row.undos,
      startedAt: row.startedAt.toISOString(),
      finishedAt: (row.finishedAt as Date).toISOString(),
    }));
  }

  async bestWins(drawCount: DrawCount, limit: number): Promise<BestWin[]> {
    // The best game of each player: among ties, the one started over the fewest times, then the one
    // with the fewest moves undone, then the earliest. Players are ranked the same way.
    const bestOfEachPlayer = this.uow.db
      .selectFrom('gameSession')
      .innerJoin('user', 'user.id', 'gameSession.playerId')
      .distinctOn('gameSession.playerId')
      .select([
        sql<string>`coalesce(${sql.ref('user.displayUsername')}, ${sql.ref('user.username')}, ${sql.ref('user.name')})`.as(
          'playerName',
        ),
        'gameSession.score',
        'gameSession.restarts',
        'gameSession.undos',
        'gameSession.finishedAt',
        // Added up before only the best game of each player is kept.
        sql<string>`sum(${sql.ref('gameSession.score')}) over (partition by ${sql.ref('gameSession.playerId')})`.as(
          'totalScore',
        ),
      ])
      .where('gameSession.gameId', '=', GAME_ID)
      .where('gameSession.mode', '=', toMode(drawCount))
      .where('gameSession.status', '=', 'won')
      .where(eb => eb.or([eb('user.banned', 'is', null), eb('user.banned', '=', false)]))
      .orderBy('gameSession.playerId')
      .orderBy('gameSession.score', 'desc')
      .orderBy('gameSession.restarts', 'asc')
      .orderBy('gameSession.undos', 'asc')
      .orderBy('gameSession.finishedAt', 'asc');

    const rows = await this.uow.db
      .selectFrom(bestOfEachPlayer.as('best'))
      .selectAll()
      .orderBy('score', 'desc')
      .orderBy('restarts', 'asc')
      .orderBy('undos', 'asc')
      .orderBy('finishedAt', 'asc')
      .limit(limit)
      .execute();

    return rows.map(row => ({
      playerName: row.playerName,
      score: row.score,
      restarts: row.restarts,
      undos: row.undos,
      wonAt: (row.finishedAt as Date).toISOString(),
      totalScore: Number(row.totalScore),
    }));
  }
}
