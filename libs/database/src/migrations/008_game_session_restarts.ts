import { type Kysely, sql } from 'kysely';

// How many times each game was started over, so that rankings can tell those games apart.
export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    alter table "game_session" add column "restarts" integer not null default 0;
  `.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`alter table "game_session" drop column "restarts";`.execute(db);
}
