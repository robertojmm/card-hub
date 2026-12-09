import { Query } from '@card-hub/domain-driven-design-application';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

import type { BestWin, SolitaireKlondikeReadModel } from '../solitaire-klondike.read-model';

const SIZE = 20;

export interface GetLeaderboardInput {
  drawCount: DrawCount;
}

export interface LeaderboardEntry extends BestWin {
  /** Players with the same score share it. */
  position: number;
}

/** The best players, by their best won game. */
export class GetLeaderboardQuery extends Query<GetLeaderboardInput, LeaderboardEntry[]> {
  constructor(private readonly readModel: SolitaireKlondikeReadModel) {
    super();
  }

  async execute({ drawCount }: GetLeaderboardInput): Promise<LeaderboardEntry[]> {
    const wins = await this.readModel.bestWins(drawCount, SIZE);

    return wins.map((win, index) => ({
      ...win,
      position:
        index > 0 && wins[index - 1].score === win.score
          ? wins.findIndex(other => other.score === win.score) + 1
          : index + 1,
    }));
  }
}
