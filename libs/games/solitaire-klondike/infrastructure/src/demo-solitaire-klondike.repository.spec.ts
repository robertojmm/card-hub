import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { TemporaryStoreGameActionHistory } from '@card-hub/game-action-history';
import { PlayerId } from '@card-hub/shared-kernel';
import { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';
import { InMemoryTemporaryStore } from '@card-hub/temporary-store';

import { DemoSolitaireKlondikeRepository } from './demo-solitaire-klondike.repository';

const startGame = (playerId: PlayerId) =>
  SolitaireKlondike.initializeGame({ playerId, now: new Date() });

describe('DemoSolitaireKlondikeRepository', () => {
  const playerId = PlayerId.generate();
  let store: InMemoryTemporaryStore;
  let repository: DemoSolitaireKlondikeRepository;

  beforeEach(() => {
    store = new InMemoryTemporaryStore();
    repository = new DemoSolitaireKlondikeRepository(
      store,
      new TemporaryStoreGameActionHistory(store, 3600),
    );
  });

  test('finds a saved game exactly as it was', async () => {
    const game = startGame(playerId);
    game.drawFromStock();

    await repository.save(game);

    const found = await repository.findInProgressByPlayerId(playerId);
    assert.deepEqual(found?.toPrimitives(), game.toPrimitives());
  });

  test('does not find games of other players', async () => {
    await repository.save(startGame(PlayerId.generate()));

    assert.equal(await repository.findInProgressByPlayerId(playerId), undefined);
  });

  test('forgets finished games', async () => {
    const game = startGame(playerId);
    await repository.save(game);

    game.abandon(new Date());
    await repository.save(game);

    assert.equal(await repository.findInProgressByPlayerId(playerId), undefined);
  });

  test('keeps the history of the game, to undo its moves', async () => {
    const game = startGame(playerId);
    await repository.save(game);
    game.pullEvents();
    game.drawFromStock();
    await repository.save(game);

    const history = await store.lastOfList(`game-action-history:${game.id.toPrimitives()}`, 5);

    assert.equal(history.length, 2);
  });

  test('gives the player one more hour each time', async t => {
    const set = t.mock.method(store, 'set');
    const game = startGame(playerId);

    await repository.save(game);
    game.drawFromStock();
    await repository.save(game);

    assert.deepEqual(
      set.mock.calls
        .filter(call => String(call.arguments[0]).startsWith('demo:'))
        .map(call => call.arguments[2]),
      [3600, 3600],
    );
  });
});
