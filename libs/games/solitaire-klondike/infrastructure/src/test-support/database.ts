import { PGlite } from '@electric-sql/pglite';
import { CamelCasePlugin, Kysely, PGliteDialect } from 'kysely';

import { type Database, runMigrations } from '@card-games/database';
import { PlayerId } from '@card-games/shared-kernel';

/** An actual Postgres, with all the migrations, that lives in memory. */
export async function createDatabase(): Promise<Kysely<Database>> {
  const db = new Kysely<Database>({
    dialect: new PGliteDialect({ pglite: await PGlite.create() }),
    plugins: [new CamelCasePlugin()],
  });

  await runMigrations(db, { log() {} });

  return db;
}

export async function createPlayer(db: Kysely<Database>): Promise<PlayerId> {
  const playerId = PlayerId.generate();
  const id = playerId.toPrimitives();

  await db
    .insertInto('user')
    .values({
      id,
      name: 'player',
      email: `${id}@card-games.com`,
      emailVerified: true,
      role: 'reader',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .execute();

  return playerId;
}
