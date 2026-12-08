import 'reflect-metadata';

import assert from 'node:assert/strict';
import { after, before, describe, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { CamelCasePlugin, Kysely, PGliteDialect } from 'kysely';

import { type Database, runMigrations } from '@card-games/database';

import { GamesController } from './games.controller.js';
import { GamesResponseSchema } from './games.response.js';

describe('GamesController', () => {
  let db: Kysely<Database>;

  before(async () => {
    db = new Kysely<Database>({
      dialect: new PGliteDialect({ pglite: await PGlite.create() }),
      plugins: [new CamelCasePlugin()],
    });
    await runMigrations(db, { log() {} });
  });

  after(() => db.destroy());

  test('lists the games by name', async () => {
    await db.insertInto('game').values({ id: 'blackjack', name: 'Blackjack' }).execute();

    const games = await new GamesController(db).list();

    GamesResponseSchema.validate(games);
    assert.deepEqual(games, [
      { id: 'blackjack', name: 'Blackjack' },
      { id: 'solitaire-klondike', name: 'Solitaire Klondike' },
    ]);
  });
});
