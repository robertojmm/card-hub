import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('game')
    .addColumn('id', 'text', column => column.primaryKey())
    .addColumn('name', 'text', column => column.notNull())
    .execute();

  await sql`
    insert into "game" ("id", "name") values ('solitaire-klondike', 'Solitaire Klondike');
  `.execute(db);

  await db.schema
    .createTable('game_session')
    .addColumn('id', 'uuid', column => column.primaryKey())
    .addColumn('game_id', 'text', column => column.notNull().references('game.id'))
    .addColumn('player_id', 'text', column =>
      column.notNull().references('user.id').onDelete('cascade').onUpdate('cascade'),
    )
    .addColumn('mode', 'text', column => column.notNull())
    .addColumn('status', 'text', column => column.notNull())
    .addColumn('score', 'integer', column => column.notNull())
    .addColumn('started_at', 'timestamptz', column => column.notNull())
    .addColumn('finished_at', 'timestamptz')
    .addColumn('state', 'jsonb', column => column.notNull())
    .execute();

  await sql`
    create index "game_session_player_id_game_id_idx" on "game_session" ("player_id", "game_id");
  `.execute(db);

  await sql`
    create unique index "game_session_in_progress_idx"
    on "game_session" ("player_id", "game_id")
    where "status" = 'in-progress';
  `.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('game_session').execute();
  await db.schema.dropTable('game').execute();
}
