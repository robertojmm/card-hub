import { ColumnType } from 'kysely';

export interface GameSessionTable {
  gameSession: GameSessionTuple;
}

export interface GameSessionTuple {
  id: string;
  gameId: string;
  playerId: string;
  mode: string;
  status: string;
  score: number;
  startedAt: Date;
  finishedAt: Date | null;
  /** Json. Its shape is up to each game. */
  state: ColumnType<unknown, string, string>;
}
