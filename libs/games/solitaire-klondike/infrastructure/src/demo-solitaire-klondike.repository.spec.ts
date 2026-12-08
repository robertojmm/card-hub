import assert from 'node:assert/strict';
import { beforeEach, describe, test } from 'node:test';

import { CardFactory } from '@card-games/playing-cards';
import { PlayerId } from '@card-games/shared-kernel';
import { SolitaireKlondike } from '@card-games/solitaire-klondike-domain';
import { InMemoryTemporaryStore } from '@card-games/temporary-store';

import { DemoSolitaireKlondikeRepository } from './demo-solitaire-klondike.repository';

const startGame = (playerId: PlayerId) =>
  SolitaireKlondike.initializeGame(CardFactory.createStandardDeck(), { playerId, now: new Date() });

describe('DemoSolitaireKlondikeRepository', () => {
  const playerId = PlayerId.generate();
  let store: InMemoryTemporaryStore;
  let repository: DemoSolitaireKlondikeRepository;

  beforeEach(() => {
    store = new InMemoryTemporaryStore();
    repository = new DemoSolitaireKlondikeRepository(store);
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

  test('gives the player one more hour each time', async t => {
    const set = t.mock.method(store, 'set');
    const game = startGame(playerId);

    await repository.save(game);
    game.drawFromStock();
    await repository.save(game);

    assert.deepEqual(
      set.mock.calls.map(call => call.arguments[2]),
      [3600, 3600],
    );
  });
});
