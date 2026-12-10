import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Suit } from '@card-hub/playing-cards';

import type { SolitaireKlondike } from './solitaire-klondike.game';
import { cards } from './test-support/cards';
import { createGame, DEAD_END, NOW, STARTED_AT, startGame } from './test-support/game';

const primitives = (codes: string) => cards(codes).map(card => card.toPrimitives());

const eventsOf = (game: SolitaireKlondike) =>
  game
    .getEvents()
    .map(({ type, payload }) => [type.replace('games.solitaire-klondike.', ''), payload]);

describe('SolitaireKlondike events', () => {
  test('starting a game', () => {
    const game = startGame({
      drawCount: 3,
    });

    assert.deepEqual(eventsOf(game), [
      ['game-started', { playerId: game.playerId.toPrimitives(), drawCount: 3 }],
    ]);
    const [event] = game.getEvents();
    assert.equal(event.aggregateId, game.id.toPrimitives());
    assert.equal(event.occurredOn, STARTED_AT);
    assert.equal(event.type, 'games.solitaire-klondike.game-started');
  });

  test('restoring a game is not news', () => {
    assert.ok(!createGame().hasEvents());
  });

  test('starting over', () => {
    const game = createGame({ ...DEAD_END, seed: 7, restarts: 1 });

    game.restart(NOW);

    assert.deepEqual(eventsOf(game), [
      ['game-restarted', { playerId: game.playerId.toPrimitives(), restarts: 2 }],
    ]);
    assert.equal(game.getEvents()[0].occurredOn, NOW);
  });

  test('undoing a move', () => {
    const game = createGame({ moves: 0, undos: 2 });
    const before = game.toPrimitives();
    game.drawFromStock();
    game.pullEvents();

    game.undo(before, NOW);

    assert.deepEqual(eventsOf(game), [
      ['move-undone', { playerId: game.playerId.toPrimitives(), undos: 3 }],
    ]);
    assert.equal(game.getEvents()[0].occurredOn, NOW);
  });

  test('drawing from the stock', () => {
    const game = createGame({ drawCount: 3 });

    game.drawFromStock();

    assert.deepEqual(eventsOf(game), [['cards-drawn', { cards: primitives('KC QC JC') }]]);
  });

  test('recycling the waste', () => {
    const game = createGame({ restTo: 'waste' });

    game.recycleWaste();

    assert.deepEqual(eventsOf(game), [['waste-recycled', {}]]);
  });

  test('moving from the waste to a column', () => {
    const game = createGame({ columns: { 2: { faceUp: '9S' } }, waste: '8H' });

    game.moveWasteToColumn(2);

    assert.deepEqual(eventsOf(game), [
      [
        'cards-moved',
        { cards: primitives('8H'), from: { type: 'waste' }, to: { type: 'column', index: 2 } },
      ],
    ]);
  });

  test('moving from the waste to a foundation', () => {
    const game = createGame({ waste: 'AH' });

    game.moveWasteToFoundation(NOW);

    assert.deepEqual(eventsOf(game), [
      [
        'cards-moved',
        {
          cards: primitives('AH'),
          from: { type: 'waste' },
          to: { type: 'foundation', suit: Suit.Hearts },
        },
      ],
    ]);
  });

  test('moving between columns, turning over a card', () => {
    const game = createGame({
      columns: { 0: { faceDown: '4D', faceUp: '8H 7C' }, 6: { faceUp: '9C' } },
    });

    game.moveColumnToColumn(0, 6, 2);

    assert.deepEqual(eventsOf(game), [
      [
        'cards-moved',
        {
          cards: primitives('8H 7C'),
          from: { type: 'column', index: 0 },
          to: { type: 'column', index: 6 },
        },
      ],
      ['card-turned-over', { card: primitives('4D')[0], columnIndex: 0 }],
    ]);
  });

  test('moving between columns without turning over any card', () => {
    const game = createGame({
      columns: { 0: { faceDown: '4D', faceUp: '9S 8H' }, 6: { faceUp: '9C' } },
    });

    game.moveColumnToColumn(0, 6);

    assert.deepEqual(
      eventsOf(game).map(([type]) => type),
      ['cards-moved'],
    );
  });

  test('moving from a column to a foundation, turning over a card', () => {
    const game = createGame({ columns: { 3: { faceDown: '5C', faceUp: 'AH' } } });

    game.moveColumnToFoundation(3, NOW);

    assert.deepEqual(eventsOf(game), [
      [
        'cards-moved',
        {
          cards: primitives('AH'),
          from: { type: 'column', index: 3 },
          to: { type: 'foundation', suit: Suit.Hearts },
        },
      ],
      ['card-turned-over', { card: primitives('5C')[0], columnIndex: 3 }],
    ]);
  });

  test('moving from a foundation to a column', () => {
    const game = createGame({ foundations: { hearts: 2 }, columns: { 0: { faceUp: '3S' } } });

    game.moveFoundationToColumn(Suit.Hearts, 0);

    assert.deepEqual(eventsOf(game), [
      [
        'cards-moved',
        {
          cards: primitives('2H'),
          from: { type: 'foundation', suit: Suit.Hearts },
          to: { type: 'column', index: 0 },
        },
      ],
    ]);
  });

  test('winning from a column', () => {
    const game = createGame({
      foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 12 },
      columns: { 0: { faceUp: 'KC' } },
    });

    game.moveColumnToFoundation(0, NOW);

    assert.deepEqual(
      eventsOf(game).map(([type]) => type),
      ['cards-moved', 'game-won'],
    );
    assert.deepEqual(game.getEvents()[1].payload, {
      playerId: game.playerId.toPrimitives(),
      score: 243,
    });
    assert.equal(game.getEvents()[1].occurredOn, NOW);
  });

  test('winning from the waste', () => {
    const game = createGame({
      foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 12 },
      waste: 'KC',
    });

    game.moveWasteToFoundation(NOW);

    assert.deepEqual(
      eventsOf(game).map(([type]) => type),
      ['cards-moved', 'game-won'],
    );
    assert.deepEqual(game.getEvents()[1].payload, {
      playerId: game.playerId.toPrimitives(),
      score: 243,
    });
    assert.equal(game.getEvents()[1].occurredOn, NOW);
  });

  test('abandoning', () => {
    const game = createGame({ score: 50 });

    game.abandon(NOW);

    assert.deepEqual(eventsOf(game), [
      ['game-abandoned', { playerId: game.playerId.toPrimitives(), score: 50 }],
    ]);
    assert.equal(game.getEvents()[0].occurredOn, NOW);
  });
});
