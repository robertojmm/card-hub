import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import type { BestWin, SolitaireKlondikeReadModel } from '../solitaire-klondike.read-model';
import { GetLeaderboardQuery } from './get-leaderboard.query';

const win = (playerName: string, score: number, restarts = 0, undos = 0): BestWin => ({
  playerName,
  score,
  restarts,
  undos,
  wonAt: '2026-01-01T10:05:00.000Z',
  totalScore: score,
});

describe('GetLeaderboard', () => {
  test('ranks the best wins, sharing the position among ties', async () => {
    let asked: unknown[] = [];
    const readModel: SolitaireKlondikeReadModel = {
      statsOf: async () => [],
      finishedGamesOf: async () => [],
      bestWins: async (...args) => {
        asked = args;
        return [
          win('ana', 900),
          win('bea', 800),
          win('carla', 800),
          win('dani', 800, 1),
          win('eva', 800, 1),
          win('gael', 800, 1, 3),
          win('fran', 700),
        ];
      },
    };

    const entries = await new GetLeaderboardQuery(readModel).execute({ drawCount: 3 });

    assert.deepEqual(asked, [3, 20]);
    assert.deepEqual(
      entries.map(({ playerName, position }) => [playerName, position]),
      [
        ['ana', 1],
        ['bea', 2],
        ['carla', 2],
        // Same score, but they started the game over: behind those who did not.
        ['dani', 4],
        ['eva', 4],
        // Started over as many times, but undid moves: behind them too.
        ['gael', 6],
        ['fran', 7],
      ],
    );
  });
});
