import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InvariantViolationException } from '@card-hub/domain-driven-design-domain';
import { PlayerId } from '@card-hub/shared-kernel';
import type { DrawCount } from '@card-hub/solitaire-klondike-domain';

import { createContext } from '../test-support/fakes';
import { createGame, NOW, PLAYER_ID } from '../test-support/games';
import { StartGameUseCase } from './start-game.use-case';

describe('StartGame', () => {
  test('starts and saves a game', async () => {
    const { dependencies, eventPublisher, games } = createContext();

    const view = await new StartGameUseCase(...dependencies).execute({ playerId: PLAYER_ID });

    assert.equal(view.status, 'in-progress');
    assert.equal(view.drawCount, 1);
    assert.equal(view.startedAt, NOW.toISOString());
    assert.equal(games.get(view.id)?.playerId, PLAYER_ID);
    assert.deepEqual(eventPublisher.types, ['game-started']);
  });

  test('can draw three cards', async () => {
    const { dependencies } = createContext();

    const view = await new StartGameUseCase(...dependencies).execute({
      playerId: PLAYER_ID,
      drawCount: 3,
    });

    assert.equal(view.drawCount, 3);
  });

  test('abandons the game the player had in progress', async () => {
    const previous = createGame();
    const { dependencies, eventPublisher, games, repository } = createContext(previous);

    const view = await new StartGameUseCase(...dependencies).execute({ playerId: PLAYER_ID });

    assert.notEqual(view.id, previous.id);
    assert.equal(games.get(previous.id)?.finishedAt, NOW.toISOString());
    assert.deepEqual(eventPublisher.types, ['game-abandoned', 'game-started']);
    // Each game is saved before its events are pulled, for the repository to read them.
    assert.deepEqual(repository.eventsOnSave, [
      ['games.solitaire-klondike.game-abandoned'],
      ['games.solitaire-klondike.game-started'],
    ]);
  });

  test('leaves alone finished games and those of other players', async () => {
    const finished = createGame({ finishedAt: NOW.toISOString() });
    const another = createGame({ playerId: PlayerId.generate().toPrimitives() });
    const { dependencies, eventPublisher, games } = createContext(finished, another);

    await new StartGameUseCase(...dependencies).execute({ playerId: PLAYER_ID });

    assert.deepEqual(games.get(finished.id), finished);
    assert.deepEqual(games.get(another.id), another);
    assert.deepEqual(eventPublisher.types, ['game-started']);
  });

  test('keeps the game in progress when the new one cannot be started', async () => {
    const previous = createGame();
    const { dependencies, games } = createContext(previous);

    await assert.rejects(
      new StartGameUseCase(...dependencies).execute({
        playerId: PLAYER_ID,
        drawCount: 2 as DrawCount,
      }),
      InvariantViolationException,
    );

    assert.deepEqual([...games.values()], [previous]);
  });
});
