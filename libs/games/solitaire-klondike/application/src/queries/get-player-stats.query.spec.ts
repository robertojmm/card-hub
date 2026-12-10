import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type {
  FinishedGameSummary,
  SolitaireKlondikeReadModel,
} from '../solitaire-klondike.read-model';
import { PLAYER_ID } from '../test-support/games';
import { GetPlayerStatsQuery } from './get-player-stats.query';

const GAME: FinishedGameSummary = {
  id: 'game',
  drawCount: 1,
  status: 'won',
  score: 700,
  restarts: 0,
  undos: 0,
  startedAt: '2026-01-01T10:00:00.000Z',
  finishedAt: '2026-01-01T10:05:00.000Z',
};

function readModel(overrides: Partial<SolitaireKlondikeReadModel>): SolitaireKlondikeReadModel {
  return {
    statsOf: async () => [],
    finishedGamesOf: async () => [],
    bestWins: async () => [],
    ...overrides,
  };
}

describe('GetPlayerStats', () => {
  test('gives the stats of each draw count, with the share of games won', async () => {
    const query = new GetPlayerStatsQuery(
      readModel({
        statsOf: async () => [
          {
            drawCount: 3,
            played: 4,
            won: 1,
            abandoned: 3,
            bestScore: 700,
            fastestWinInSeconds: 300,
          },
        ],
      }),
    );

    const stats = await query.execute({ playerId: PLAYER_ID });

    assert.deepEqual(stats.byDrawCount, [
      {
        drawCount: 1,
        played: 0,
        won: 0,
        abandoned: 0,
        bestScore: undefined,
        fastestWinInSeconds: undefined,
        winRate: 0,
      },
      {
        drawCount: 3,
        played: 4,
        won: 1,
        abandoned: 3,
        bestScore: 700,
        fastestWinInSeconds: 300,
        winRate: 0.25,
      },
    ]);
  });

  test('gives the last ten games of the player', async () => {
    let asked: unknown[] = [];
    const query = new GetPlayerStatsQuery(
      readModel({
        finishedGamesOf: async (...args) => {
          asked = args;
          return [GAME];
        },
      }),
    );

    const stats = await query.execute({ playerId: PLAYER_ID });

    assert.deepEqual(asked, [PLAYER_ID, 10]);
    assert.deepEqual(stats.recentGames, [GAME]);
  });
});
