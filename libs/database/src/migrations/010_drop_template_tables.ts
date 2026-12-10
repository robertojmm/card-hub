import { type Kysely, sql } from 'kysely';

// The book and author tables came with the project template, and were never used.
export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('book').ifExists().execute();
  await db.schema.dropTable('author').ifExists().execute();
}

// As 001_initial left them.
export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('author')
    .addColumn('id', 'uuid', column => column.primaryKey())
    .addColumn('name', 'text', column => column.notNull())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .execute();
  await db.schema
    .createTable('book')
    .addColumn('id', 'uuid', column => column.primaryKey())
    .addColumn('title', 'text', column => column.notNull())
    .addColumn('type', 'text', column => column.notNull())
    .addColumn('volume_number', 'int4', column => column.notNull())
    .addColumn('language', 'text', column => column.notNull())
    .addColumn('publisher', 'text', column => column.notNull())
    .addColumn('year', 'int4', column => column.notNull())
    .addColumn('cover_path', 'text', column => column.notNull())
    .addColumn('created_at', 'timestamptz', column => column.notNull().defaultTo(sql`now()`))
    .addColumn('updated_at', 'timestamptz')
    .execute();
}
