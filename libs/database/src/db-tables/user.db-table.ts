import { Nullish } from '@card-games/custom-types';
import { ColumnType } from 'kysely';

export interface UserTable {
  user: UserTuple;
}

export interface UserTuple {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: Nullish<string>;
  role: string;
  banned: Nullish<boolean>;
  banReason: Nullish<string>;

  createdAt: ColumnType<Date, Date, never>;
  updatedAt: ColumnType<Date, Date, Date>;
}
