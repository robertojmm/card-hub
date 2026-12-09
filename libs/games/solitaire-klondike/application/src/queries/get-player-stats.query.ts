import { Query } from '@card-hub/domain-driven-design-application';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

import type {
  DrawCountStats,
  FinishedGameSummary,
  SolitaireKlondikeReadModel,
} from '../solitaire-klondike.read-model';

const DRAW_COUNTS: DrawCount[] = [1, 3];
const RECENT_GAMES = 10;

export interface GetPlayerStatsInput {
  playerId: string;
}

export interface PlayerStats {
  /** One for each draw count, played or not. */
  byDrawCount: (DrawCountStats & { winRate: number })[];
  recentGames: FinishedGameSummary[];
}

export class GetPlayerStatsQuery extends Query<GetPlayerStatsInput, PlayerStats> {
  constructor(private readonly readModel: SolitaireKlondikeReadModel) {
    super();
  }

  async execute({ playerId }: GetPlayerStatsInput): Promise<PlayerStats> {
    const [stats, recentGames] = await Promise.all([
      this.readModel.statsOf(playerId),
      this.readModel.finishedGamesOf(playerId, RECENT_GAMES),
    ]);

    return {
      byDrawCount: DRAW_COUNTS.map(drawCount => {
        const played = stats.find(entry => entry.drawCount === drawCount) ?? unplayed(drawCount);

        return { ...played, winRate: played.played === 0 ? 0 : played.won / played.played };
      }),
      recentGames,
    };
  }
}

function unplayed(drawCount: DrawCount): DrawCountStats {
  return {
    drawCount,
    played: 0,
    won: 0,
    abandoned: 0,
    bestScore: undefined,
    fastestWinInSeconds: undefined,
  };
}
