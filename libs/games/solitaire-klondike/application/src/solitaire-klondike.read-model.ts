import type { Nullish } from '@card-hub/custom-types';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

export interface DrawCountStats {
  drawCount: DrawCount;
  /** Finished games: won or abandoned. */
  played: number;
  won: number;
  abandoned: number;
  bestScore: Nullish<number>;
  fastestWinInSeconds: Nullish<number>;
}

export interface FinishedGameSummary {
  id: string;
  drawCount: DrawCount;
  status: 'won' | 'abandoned';
  score: number;
  startedAt: string;
  finishedAt: string;
}

export interface BestWin {
  playerName: string;
  score: number;
  wonAt: string;
}

/** What has been played, read straight from where games are kept, with no aggregates involved. */
export abstract class SolitaireKlondikeReadModel {
  /** Only for the draw counts the player has finished a game with. */
  abstract statsOf(playerId: string): Promise<DrawCountStats[]>;

  /** Most recent first. */
  abstract finishedGamesOf(playerId: string, limit: number): Promise<FinishedGameSummary[]>;

  /** The best won game of each player, best first; the earliest first among ties. */
  abstract bestWins(drawCount: DrawCount, limit: number): Promise<BestWin[]>;
}
