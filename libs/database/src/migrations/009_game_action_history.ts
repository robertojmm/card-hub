import { type Kysely, sql } from 'kysely';

// What was done in each game in progress, action by action, so that moves can be undone, and how
// many moves each game had undone, so that rankings can tell those games apart.
export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    alter table "game_session" add column "undos" integer not null default 0;
  `.execute(db);

  await db.schema
    .createTable('game_action_history')
    .addColumn('id', 'uuid', column => column.primaryKey().defaultTo(sql`gen_random_uuid()`))
    .addColumn('game_session_id', 'uuid', column =>
      column.notNull().references('game_session.id').onDelete('cascade'),
    )
    .addColumn('sequence', 'integer', column => column.notNull())
    .addColumn('events', 'jsonb', column => column.notNull())
    .addColumn('state_after', 'jsonb', column => column.notNull())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .addUniqueConstraint('game_action_history_game_session_id_sequence_key', [
      'game_session_id',
      'sequence',
    ])
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('game_action_history').execute();
  await sql`alter table "game_session" drop column "undos";`.execute(db);
}
