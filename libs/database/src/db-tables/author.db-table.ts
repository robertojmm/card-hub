import { ColumnType } from 'kysely';

export interface AuthorTable {
  author: AuthorTuple;
}

export interface AuthorTuple {
  id: string;
  name: string;

  createdAt: ColumnType<Date, Date, never>;
}
