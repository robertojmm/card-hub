import { Nullish } from '@card-games/custom-types';
import { ColumnType } from 'kysely';

export interface InviteTable {
  invite: InviteTuple;
}

export interface InviteTuple {
  email: string;
  consumedAt: ColumnType<Nullish<Date>, never, Nullish<Date>>;
  resent: number;
  lastSentAt: ColumnType<Date, Date, Date>;
  usedBy: Nullish<string>;
  createdBy: string;
  expiresAt: ColumnType<Date, Date, Date>;
  createdAt: ColumnType<Date, Date, never>;
  updatedAt: ColumnType<Date, never, Date>;
}
