export interface RecordedEvent {
  type: string;
  payload: unknown;
}

export interface GameActionEntry {
  events: RecordedEvent[];
  stateAfter: unknown;
}

export abstract class GameActionHistory {
  abstract append(sessionId: string, entry: GameActionEntry): Promise<void>;

  abstract last(sessionId: string, count: number): Promise<GameActionEntry[]>;

  abstract removeLast(sessionId: string): Promise<void>;

  abstract clear(sessionId: string): Promise<void>;
}
