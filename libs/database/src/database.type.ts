import { AccountTable, AuthorTable, BookTable, InviteTable, UserTable } from './db-tables/index';

export interface Database extends AccountTable, AuthorTable, BookTable, InviteTable, UserTable {}
