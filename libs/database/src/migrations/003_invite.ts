import { type Kysely, sql } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('invite')
    .addColumn('email', 'text', column => column.primaryKey())
    .addColumn('consumed_at', 'timestamptz')
    .addColumn('resent', 'int2', column => column.notNull().defaultTo(0))
    .addColumn('last_sent_at', 'timestamptz', column => column.notNull())
    .addColumn('used_by', 'text', column => column.references('user.id').onDelete('set null'))
    .addColumn('created_by', 'text', column =>
      column.notNull().references('user.id').onDelete('no action'),
    )
    .addColumn('expires_at', 'timestamptz', column => column.notNull())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz', column => column.notNull())
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('invite').execute();
}
