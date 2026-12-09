import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { toGameView } from './game-view';
import { createGame, STARTED_AT } from './test-support/games';

describe('GameView', () => {
  const primitives = createGame();
  const view = toGameView(SolitaireKlondike.fromPrimitives(primitives));

  test('shows the game', () => {
    assert.equal(view.id, primitives.id);
    assert.equal(view.status, 'in-progress');
    assert.equal(view.score, 50);
    assert.equal(view.drawCount, 1);
    assert.equal(view.startedAt, STARTED_AT.toISOString());
    assert.equal(view.finishedAt, undefined);
    assert.equal(view.stockCount, primitives.stock.length);
    assert.deepEqual(view.columns[0], {
      faceDownCount: 1,
      faceUp: [{ id: 'A-spades', rank: 'A', suit: 'spades' }],
    });
    assert.deepEqual(
      view.waste.map(card => card.id),
      ['5-spades', '3-hearts'],
    );
    assert.deepEqual(
      view.foundations.find(foundation => foundation.suit === 'hearts')?.cards.map(card => card.id),
      ['A-hearts', '2-hearts'],
    );
  });

  test('lists the legal moves as the move endpoint takes them', () => {
    // The 3 of hearts on top of the waste, and the ace of spades atop the first column.
    assert.deepEqual(
      view.legalMoves.filter(move => move.to.type === 'foundation'),
      [
        { from: { type: 'waste' }, to: { type: 'foundation' }, amount: 1 },
        { from: { type: 'column', index: 0 }, to: { type: 'foundation' }, amount: 1 },
      ],
    );
  });

  test('gives a hint, as the move endpoint takes it', () => {
    assert.deepEqual(view.hint, {
      type: 'move',
      move: { from: { type: 'waste' }, to: { type: 'foundation' }, amount: 1 },
    });
  });

  test('never reveals hidden cards', () => {
    const shown = new Set(
      JSON.stringify(view).match(/(?<="id":")[^"]+-(spades|hearts|diamonds|clubs)/g),
    );
    const hidden = [...primitives.stock, ...primitives.columns.flatMap(column => column.faceDown)];

    assert.equal(shown.size, 52 - hidden.length);
    for (const { rank, suit } of hidden) {
      assert.ok(!shown.has(`${rank}-${suit}`));
    }
  });
});
