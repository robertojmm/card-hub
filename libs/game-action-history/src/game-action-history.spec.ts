import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { describe, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { CamelCasePlugin, Kysely, PGliteDialect } from 'kysely';

import { type Database, runMigrations } from '@card-hub/database';
import { KyselyUnitOfWork } from '@card-hub/kysely-unit-of-work';
import { InMemoryTemporaryStore } from '@card-hub/temporary-store';

import type { GameActionEntry, GameActionHistory } from './game-action-history';
import { KyselyGameActionHistory } from './kysely-game-action-history';
import { TemporaryStoreGameActionHistory } from './temporary-store-game-action-history';

const entry = (action: number): GameActionEntry => ({
  events: [{ type: 'moved', payload: { action } }],
  stateAfter: { action },
});

const actionsOf = (entries: GameActionEntry[]) =>
  entries.map(({ stateAfter }) => (stateAfter as { action: number }).action);

interface Setup {
  history: GameActionHistory;
  /** A session the history can write down actions for. */
  createSession(): Promise<string>;
}

function behavesAsAHistory(name: string, setUp: () => Promise<Setup>) {
  describe(name, () => {
    test('gives back the last actions, the oldest first', async () => {
      const { history, createSession } = await setUp();
      const session = await createSession();
      assert.deepEqual(await history.last(session, 2), []);

      for (const action of [1, 2, 3]) {
        await history.append(session, entry(action));
      }

      assert.deepEqual(await history.last(session, 2), [entry(2), entry(3)]);
      assert.deepEqual(actionsOf(await history.last(session, 10)), [1, 2, 3]);
      assert.deepEqual(await history.last(session, 0), []);
    });

    test('forgets the last action, and goes on counting after the one left', async () => {
      const { history, createSession } = await setUp();
      const session = await createSession();
      await history.append(session, entry(1));
      await history.append(session, entry(2));

      await history.removeLast(session);
      await history.append(session, entry(3));
      await history.removeLast(session);
      await history.removeLast(session);
      await history.removeLast(session);

      assert.deepEqual(await history.last(session, 10), []);
      await history.append(session, entry(4));
      assert.deepEqual(actionsOf(await history.last(session, 10)), [4]);
    });

    test('forgets every action of a session, leaving the others alone', async () => {
      const { history, createSession } = await setUp();
      const [one, other] = [await createSession(), await createSession()];
      await history.append(one, entry(1));
      await history.append(other, entry(2));

      await history.clear(one);

      assert.deepEqual(await history.last(one, 10), []);
      assert.deepEqual(actionsOf(await history.last(other, 10)), [2]);
    });
  });
}

behavesAsAHistory('TemporaryStoreGameActionHistory', async () => ({
  history: new TemporaryStoreGameActionHistory(new InMemoryTemporaryStore(), 60),
  createSession: async () => randomUUID(),
}));

behavesAsAHistory('KyselyGameActionHistory', async () => {
  const db = new Kysely<Database>({
    dialect: new PGliteDialect({ pglite: await PGlite.create() }),
    plugins: [new CamelCasePlugin()],
  });
  await runMigrations(db, { log() {} });

  const playerId = randomUUID();
  await db
    .insertInto('user')
    .values({
      id: playerId,
      name: 'player',
      email: `${playerId}@card-hub.com`,
      emailVerified: true,
      role: 'reader',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();

  return {
    history: new KyselyGameActionHistory(new KyselyUnitOfWork(db)),
    async createSession() {
      const id = randomUUID();
      await db
        .insertInto('gameSession')
        .values({
          id,
          gameId: 'solitaire-klondike',
          playerId,
          mode: 'draw-1',
          status: 'in-progress',
          score: 0,
          startedAt: new Date(),
          finishedAt: null,
          state: '{}',
        })
        .execute();
      // A player has a single game in progress at a time.
      await db.updateTable('gameSession').set({ status: 'won' }).where('id', '=', id).execute();
      return id;
    },
  };
});
