import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { PlayerId } from '@card-games/shared-kernel';

import { createContext } from '../test-support/fakes';
import { createGame, NOW, PLAYER_ID } from '../test-support/games';
import { GetGameInProgressUseCase } from './get-game-in-progress.use-case';

describe('GetGameInProgress', () => {
  test('gets the game the player can resume', async () => {
    const game = createGame();
    const { repository } = createContext(
      createGame({ finishedAt: NOW.toISOString() }),
      createGame({ playerId: PlayerId.generate().toPrimitives() }),
      game,
    );

    const view = await new GetGameInProgressUseCase(repository).execute({ playerId: PLAYER_ID });

    assert.equal(view?.id, game.id);
  });

  test('gets nothing when there is none', async () => {
    const { repository } = createContext(createGame({ finishedAt: NOW.toISOString() }));

    const view = await new GetGameInProgressUseCase(repository).execute({ playerId: PLAYER_ID });

    assert.equal(view, undefined);
  });
});
