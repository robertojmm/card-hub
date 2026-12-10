import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  IllegalMoveException,
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '@card-hub/solitaire-klondike-domain';

import { createContext } from '../test-support/fakes';
import { createGame, PLAYER_ID } from '../test-support/games';
import { UndoMoveUseCase } from './undo-move.use-case';

const input = { playerId: PLAYER_ID };

/** A game just dealt, and the same game once a card has been drawn, as the history keeps them. */
function playedOnce() {
  const dealt = createGame({ moves: 0 });
  const game = SolitaireKlondike.fromPrimitives(dealt);
  game.drawFromStock();

  return { dealt, drawn: game.toPrimitives() };
}

function setUp(stored: SolitaireKlondikePrimitives, history: SolitaireKlondikePrimitives[]) {
  const context = createContext(stored);
  context.history.entries.set(
    stored.id,
    history.map(stateAfter => ({ events: [], stateAfter })),
  );

  return { ...context, undoMove: new UndoMoveUseCase(...context.dependencies, context.history) };
}

describe('UndoMoveUseCase', () => {
  test('goes back to how the game was before the last move', async () => {
    const { dealt, drawn } = playedOnce();
    const { undoMove, eventPublisher, games } = setUp(drawn, [dealt, drawn]);

    const view = await undoMove.execute(input);

    assert.equal(view.stockCount, dealt.stock.length);
    assert.equal(view.waste.length, dealt.waste.length);
    assert.equal(view.score, dealt.score - 15);
    assert.equal(view.undos, 1);
    assert.equal(view.canUndo, false);
    assert.deepEqual(eventPublisher.types, ['move-undone']);
    assert.equal(games.get(drawn.id)?.undos, 1);
  });

  test('is rejected when there is no move to undo', async () => {
    const { dealt } = playedOnce();
    const { undoMove, eventPublisher, games } = setUp(dealt, [dealt]);

    await assert.rejects(undoMove.execute(input), IllegalMoveException);

    assert.deepEqual([...games.values()], [dealt]);
    assert.deepEqual(eventPublisher.types, []);
  });

  test('is rejected when the game before the last move is unknown', async () => {
    const { drawn } = playedOnce();
    const { undoMove, eventPublisher, games } = setUp(drawn, [drawn]);

    await assert.rejects(undoMove.execute(input), IllegalMoveException);

    assert.deepEqual([...games.values()], [drawn]);
    assert.deepEqual(eventPublisher.types, []);
  });
});
