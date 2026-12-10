import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { SolitaireKlondike } from '@card-hub/solitaire-klondike-domain';

import { toGameView } from './game-view';
import {
  createDeadEndGame,
  createFinishableGame,
  createGame,
  STARTED_AT,
} from './test-support/games';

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

  test('offers to start over only at a dead end, and only if the deal can be repeated', () => {
    const viewOf = (game: typeof primitives) => toGameView(SolitaireKlondike.fromPrimitives(game));

    assert.equal(viewOf(createGame({ seed: 7 })).canRestart, false);
    assert.equal(viewOf(createDeadEndGame()).canRestart, true);
    assert.equal(viewOf(createDeadEndGame({ seed: undefined })).canRestart, false);
  });

  test('offers to finish only with every card face up, and none left to draw', () => {
    assert.equal(view.canFinish, false);
    assert.equal(
      toGameView(SolitaireKlondike.fromPrimitives(createFinishableGame())).canFinish,
      true,
    );
  });

  test('counts how many times the game was started over', () => {
    assert.equal(view.restarts, 0);
    assert.equal(
      toGameView(SolitaireKlondike.fromPrimitives(createDeadEndGame({ restarts: 2 }))).restarts,
      2,
    );
  });

  test('offers to undo only once a move was made, and counts the moves undone', () => {
    const viewOf = (changes: Parameters<typeof createGame>[0]) =>
      toGameView(SolitaireKlondike.fromPrimitives(createGame(changes)));

    assert.equal(view.canUndo, false);
    assert.equal(view.undos, 0);
    assert.equal(viewOf({ moves: 2, undos: 3 }).canUndo, true);
    assert.equal(viewOf({ moves: 2, undos: 3 }).undos, 3);
    assert.equal(viewOf({ moves: 2, finishedAt: STARTED_AT.toISOString() }).canUndo, false);
  });

  test('never reveals the seed, which would give the whole deal away', () => {
    const seed = 1234567;
    const shown = toGameView(SolitaireKlondike.fromPrimitives(createGame({ seed })));

    assert.ok(!('seed' in shown));
    assert.ok(!JSON.stringify(shown).includes(String(seed)));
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
