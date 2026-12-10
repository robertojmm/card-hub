import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { TemporaryStoreGameActionHistory } from '@card-hub/game-action-history';
import { PlayerId } from '@card-hub/shared-kernel';
import { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';
import { InMemoryTemporaryStore } from '@card-hub/temporary-store';

import { recordActionHistory } from './solitaire-klondike-action-history';

/** Saves the game as the repositories do: writing down its events, and then pulling them. */
function setUp() {
  const history = new TemporaryStoreGameActionHistory(new InMemoryTemporaryStore(), 60);
  const game = SolitaireKlondike.initializeGame({ playerId: PlayerId.generate(), now: new Date() });
  const sessionId = game.id.toPrimitives();

  return {
    game,
    async save() {
      await recordActionHistory(game, history);
      game.pullEvents();
    },
    async written() {
      return (await history.last(sessionId, 100)).map(({ events }) =>
        events.map(({ type }) => type.replace('games.solitaire-klondike.', '')).join(' '),
      );
    },
    last: () => history.last(sessionId, 1),
  };
}

describe('Solitaire Klondike action history', () => {
  test('starts with the deal, and goes on with each action and how it left the game', async () => {
    const { game, save, written, last } = setUp();
    await save();

    game.drawFromStock();
    await save();

    assert.deepEqual(await written(), ['game-started', 'cards-drawn']);
    assert.deepEqual((await last())[0].stateAfter, JSON.parse(JSON.stringify(game.toPrimitives())));
  });

  test('forgets the move undone', async () => {
    const { game, save, written } = setUp();
    await save();
    const dealt = game.toPrimitives();
    game.drawFromStock();
    await save();

    game.undo(dealt, new Date());
    await save();

    assert.deepEqual(await written(), ['game-started']);
  });

  test('writes nothing when nothing happened', async () => {
    const { save, written } = setUp();
    await save();

    await save();

    assert.deepEqual(await written(), ['game-started']);
  });

  test('forgets everything once the game is over', async () => {
    const { game, save, written } = setUp();
    await save();
    game.drawFromStock();
    await save();

    game.abandon(new Date());
    await save();

    assert.deepEqual(await written(), []);
  });
});
