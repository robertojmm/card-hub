import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import type { Kysely } from 'kysely';

import type { Database } from '@card-hub/database';
import { Uuid } from '@card-hub/domain-driven-design-domain';
import { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import type { PlayerId } from '@card-hub/shared-kernel';

import { KyselySolitaireKlondikeReadModel } from './kysely-solitaire-klondike.read-model';
import { createDatabase, createPlayer } from './test-support/database';

const START = new Date('2026-01-01T10:00:00.000Z');
const minutesAfterStart = (minutes: number) => new Date(START.getTime() + minutes * 60_000);

interface GameSetup {
  status: 'in-progress' | 'won' | 'abandoned';
  score: number;
  drawCount?: 1 | 3;
  /** How long it lasted, when finished. */
  minutes?: number;
  /** When it started, in minutes after START. */
  startsAfter?: number;
  restarts?: number;
  undos?: number;
}

describe('KyselySolitaireKlondikeReadModel', () => {
  let db: Kysely<Database>;
  let readModel: KyselySolitaireKlondikeReadModel;

  async function addGame(playerId: PlayerId, setup: GameSetup) {
    const startedAt = minutesAfterStart(setup.startsAfter ?? 0);

    await db
      .insertInto('gameSession')
      .values({
        id: Uuid.generate().toPrimitives(),
        gameId: 'solitaire-klondike',
        playerId: playerId.toPrimitives(),
        mode: `draw-${setup.drawCount ?? 1}`,
        status: setup.status,
        score: setup.score,
        restarts: setup.restarts,
        undos: setup.undos,
        startedAt,
        finishedAt:
          setup.status === 'in-progress'
            ? null
            : new Date(startedAt.getTime() + (setup.minutes ?? 5) * 60_000),
        // The read model never looks inside.
        state: '{}',
      })
      .execute();
  }

  before(async () => {
    db = await createDatabase();
    readModel = new KyselySolitaireKlondikeReadModel(new KyselyUnitOfWork(db));
  });

  after(() => db.destroy());

  test('sums up the finished games of the player, by draw count', async () => {
    const player = await createPlayer(db);
    await addGame(player, { status: 'won', score: 600, minutes: 8 });
    await addGame(player, { status: 'won', score: 900, minutes: 12 });
    await addGame(player, { status: 'abandoned', score: 1200 });
    await addGame(player, { status: 'abandoned', score: 50, drawCount: 3 });
    await addGame(player, { status: 'in-progress', score: 2000, drawCount: 3 });
    await addGame(await createPlayer(db), { status: 'won', score: 5000 });

    assert.deepEqual(await readModel.statsOf(player.toPrimitives()), [
      { drawCount: 1, played: 3, won: 2, abandoned: 1, bestScore: 900, fastestWinInSeconds: 480 },
      {
        drawCount: 3,
        played: 1,
        won: 0,
        abandoned: 1,
        bestScore: undefined,
        fastestWinInSeconds: undefined,
      },
    ]);
  });

  test('has no stats for a player who has finished no game', async () => {
    const player = await createPlayer(db);
    await addGame(player, { status: 'in-progress', score: 0 });

    assert.deepEqual(await readModel.statsOf(player.toPrimitives()), []);
  });

  test('lists the finished games of the player, the most recent first', async () => {
    const player = await createPlayer(db);
    await addGame(player, { status: 'won', score: 600, startsAfter: 0 });
    await addGame(player, { status: 'abandoned', score: 100, startsAfter: 10, drawCount: 3 });
    await addGame(player, { status: 'won', score: 700, startsAfter: 20, restarts: 2, undos: 3 });
    await addGame(player, { status: 'in-progress', score: 0, startsAfter: 30 });

    const games = await readModel.finishedGamesOf(player.toPrimitives(), 2);

    assert.deepEqual(
      games.map(({ drawCount, status, score, restarts, undos, startedAt, finishedAt }) => ({
        drawCount,
        status,
        score,
        restarts,
        undos,
        startedAt,
        finishedAt,
      })),
      [
        {
          drawCount: 1,
          status: 'won',
          score: 700,
          restarts: 2,
          undos: 3,
          startedAt: minutesAfterStart(20).toISOString(),
          finishedAt: minutesAfterStart(25).toISOString(),
        },
        {
          drawCount: 3,
          status: 'abandoned',
          score: 100,
          restarts: 0,
          undos: 0,
          startedAt: minutesAfterStart(10).toISOString(),
          finishedAt: minutesAfterStart(15).toISOString(),
        },
      ],
    );
  });

  test('ranks the best win of each player, the earliest first among ties', async () => {
    const ana = await createPlayer(db, 'Ana');
    const bea = await createPlayer(db, 'Bea');
    const carla = await createPlayer(db, 'Carla');
    const banned = await createPlayer(db, 'Banned');
    await addGame(ana, { status: 'won', score: 800, drawCount: 3 });
    await addGame(ana, { status: 'won', score: 950, drawCount: 3, startsAfter: 30 });
    // Neither adds to her total: one was not won, and the other is of another draw count.
    await addGame(ana, { status: 'abandoned', score: 70, drawCount: 3 });
    await addGame(ana, { status: 'won', score: 7, drawCount: 1 });
    await addGame(bea, { status: 'won', score: 950, drawCount: 3, startsAfter: 10 });
    await addGame(carla, { status: 'abandoned', score: 2000, drawCount: 3 });
    await addGame(carla, { status: 'won', score: 9000, drawCount: 1 });
    await addGame(banned, { status: 'won', score: 9999, drawCount: 3 });
    await db
      .updateTable('user')
      .set({ banned: true })
      .where('id', '=', banned.toPrimitives())
      .execute();

    assert.deepEqual(await readModel.bestWins(3, 10), [
      {
        playerName: 'Bea',
        score: 950,
        restarts: 0,
        undos: 0,
        wonAt: minutesAfterStart(15).toISOString(),
        totalScore: 950,
      },
      {
        playerName: 'Ana',
        score: 950,
        restarts: 0,
        undos: 0,
        wonAt: minutesAfterStart(35).toISOString(),
        totalScore: 1750,
      },
    ]);
    assert.deepEqual(
      (await readModel.bestWins(3, 1)).map(win => win.playerName),
      ['Bea'],
    );
  });

  test('ranks behind, among ties, the wins of games started over', async () => {
    const dani = await createPlayer(db, 'Dani');
    const eva = await createPlayer(db, 'Eva');
    // Dani's earlier best was started over: the later one, which was not, counts instead.
    await addGame(dani, { status: 'won', score: 700, drawCount: 1, restarts: 1 });
    await addGame(dani, { status: 'won', score: 700, drawCount: 1, startsAfter: 20 });
    // Earlier than Dani's, but started over.
    await addGame(eva, { status: 'won', score: 700, drawCount: 1, startsAfter: 10, restarts: 2 });

    const wins = (await readModel.bestWins(1, 10)).filter(win =>
      ['Dani', 'Eva'].includes(win.playerName),
    );

    assert.deepEqual(
      wins.map(({ playerName, restarts }) => [playerName, restarts]),
      [
        ['Dani', 0],
        ['Eva', 2],
      ],
    );
  });

  test('ranks behind, among ties, the wins with moves undone', async () => {
    const fede = await createPlayer(db, 'Fede');
    const gala = await createPlayer(db, 'Gala');
    await addGame(fede, { status: 'won', score: 650, drawCount: 1, undos: 4 });
    await addGame(gala, { status: 'won', score: 650, drawCount: 1, startsAfter: 10, undos: 1 });

    const wins = (await readModel.bestWins(1, 10)).filter(win =>
      ['Fede', 'Gala'].includes(win.playerName),
    );

    assert.deepEqual(
      wins.map(({ playerName, undos }) => [playerName, undos]),
      [
        ['Gala', 1],
        ['Fede', 4],
      ],
    );
  });
});
