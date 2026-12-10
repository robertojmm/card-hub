import { Query } from '@card-hub/domain-driven-design-application';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

import type { BestWin, SolitaireKlondikeReadModel } from '../solitaire-klondike.read-model';

const SIZE = 20;

export interface GetLeaderboardInput {
  drawCount: DrawCount;
}

export interface LeaderboardEntry extends BestWin {
  /** Players with the same score share it, unless they started over or undid moves more or less. */
  position: number;
}

/** The best players, by their best won game. */
export class GetLeaderboardQuery extends Query<GetLeaderboardInput, LeaderboardEntry[]> {
  constructor(private readonly readModel: SolitaireKlondikeReadModel) {
    super();
  }

  async execute({ drawCount }: GetLeaderboardInput): Promise<LeaderboardEntry[]> {
    const wins = await this.readModel.bestWins(drawCount, SIZE);

    const tied = (one: BestWin, other: BestWin) =>
      one.score === other.score && one.restarts === other.restarts && one.undos === other.undos;

    return wins.map((win, index) => ({
      ...win,
      position:
        index > 0 && tied(wins[index - 1], win)
          ? wins.findIndex(other => tied(other, win)) + 1
          : index + 1,
    }));
  }
}
