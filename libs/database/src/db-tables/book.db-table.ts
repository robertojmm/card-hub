import { ColumnType } from 'kysely';

export interface BookTable {
  book: BookTuple;
}

export interface BookTuple {
  id: string;
  title: string;
  type: string;
  volumeNumber: number;
  language: string;
  publisher: string;
  year: number;
  coverPath: string;

  createdAt: ColumnType<Date, Date, never>;
  updatedAt?: ColumnType<Date | null, never, Date>;
}
