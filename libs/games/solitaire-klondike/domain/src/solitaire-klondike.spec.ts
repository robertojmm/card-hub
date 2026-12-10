import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  DomainException,
  InvariantViolationException,
} from '@card-hub/domain-driven-design-domain';
import { Suit, seededRandom } from '@card-hub/playing-cards';

import { IllegalMoveException } from './exceptions';
import { type DrawCount, type LegalMove, SolitaireKlondike } from './solitaire-klondike.game';
import {
  createGame,
  DEAD_END,
  gamePrimitives,
  look,
  NOW,
  STARTED_AT,
  startGame,
} from './test-support/game';

/** Asserts that the move is rejected and nothing changes. */
function assertRejected(
  game: SolitaireKlondike,
  move: () => void,
  exception: typeof DomainException = IllegalMoveException,
) {
  const before = game.toPrimitives();
  const eventsBefore = game.getEvents();

  assert.throws(move, exception);
  assert.deepEqual(game.toPrimitives(), before);
  assert.deepEqual(game.getEvents(), eventsBefore);
}

/** Plays a move with the method the aggregate has for it. */
function play(game: SolitaireKlondike, { from, to, amount }: LegalMove): void {
  if (from.type === 'column' && to.type === 'column') {
    game.moveColumnToColumn(from.index, to.index, amount);
  } else if (to.type === 'column') {
    if (from.type === 'foundation') {
      game.moveFoundationToColumn(from.suit, to.index);
    } else {
      game.moveWasteToColumn(to.index);
    }
  } else if (from.type === 'waste') {
    game.moveWasteToFoundation(NOW);
  } else if (from.type === 'column') {
    game.moveColumnToFoundation(from.index, NOW);
  }
}

/**
 * Every move one could try, whether the rules allow it or not. A card always goes to the
 * foundation of its suit, so one foundation stands for the four.
 */
function candidateMoves(): LegalMove[] {
  const columns = Array.from({ length: 7 }, (_, index) => ({ type: 'column' as const, index }));
  const foundation = { type: 'foundation' as const, suit: Suit.Spades };
  const moves: LegalMove[] = [{ from: { type: 'waste' }, to: foundation, amount: 1 }];

  for (const suit of Object.values(Suit)) {
    for (const to of columns) {
      moves.push({ from: { type: 'foundation', suit }, to, amount: 1 });
    }
  }
  for (const to of columns) {
    moves.push({ from: { type: 'waste' }, to, amount: 1 });
  }
  for (const from of columns) {
    moves.push({ from, to: foundation, amount: 1 });
    for (const to of columns) {
      for (let amount = 1; amount <= 13; amount++) {
        moves.push({ from, to, amount });
      }
    }
  }

  return moves;
}

/** Leaves out which foundation, which follows from the card. */
function withoutSuitOfTarget({ from, to, amount }: LegalMove): string {
  return JSON.stringify({ from, to: to.type === 'foundation' ? 'foundation' : to, amount });
}

function succeeds(game: SolitaireKlondike, move: LegalMove): boolean {
  const copy = SolitaireKlondike.fromPrimitives(game.toPrimitives());

  try {
    play(copy, move);
    return true;
  } catch {
    return false;
  }
}

describe('SolitaireKlondike', () => {
  describe('initial deal', () => {
    test('deals the columns, leaving the rest in the stock', () => {
      const game = startGame();

      const { columns, foundations, stock, waste, drawCount } = game.toPrimitives();
      assert.deepEqual(
        columns.map(column => column.faceDown.length),
        [0, 1, 2, 3, 4, 5, 6],
      );
      assert.deepEqual(
        columns.map(column => column.faceUp.length),
        [1, 1, 1, 1, 1, 1, 1],
      );
      assert.ok(foundations.every(foundation => foundation.cards.length === 0));
      assert.equal(stock.length, 24);
      assert.equal(waste.length, 0);
      assert.equal(drawCount, 1);
      assert.equal(game.status, 'in-progress');
      assert.equal(game.restarts, 0);
    });

    test('depends only on the seed', () => {
      const deal = (seed: number) => look(startGame({ seed }));

      assert.deepEqual(deal(1), deal(1));
      assert.notDeepEqual(deal(1), deal(2));
    });

    test('gets a seed nobody can guess when none is given', () => {
      assert.notDeepEqual(look(startGame()), look(startGame()));
    });

    test('gives each game its own identity', () => {
      const create = () => startGame();

      assert.ok(!create().isEqualTo(create()));
    });
  });

  describe('primitives', () => {
    test('restore the same game', () => {
      const game = startGame({
        drawCount: 3,
      });
      game.drawFromStock();

      const restored = SolitaireKlondike.fromPrimitives(game.toPrimitives());

      assert.ok(restored.isEqualTo(game));
      assert.deepEqual(restored.toPrimitives(), game.toPrimitives());
    });

    test('of games saved before undoing existed restore them with nothing to undo', () => {
      const { undos: _, moves: __, ...old } = gamePrimitives({ undos: 2, moves: 3 });

      const game = SolitaireKlondike.fromPrimitives(old);

      assert.equal(game.undos, 0);
      assert.equal(game.canUndo(), false);
    });

    test('of games saved before seeds existed restore them, never started over', () => {
      const { seed: _, restarts: __, ...old } = gamePrimitives();

      const game = SolitaireKlondike.fromPrimitives(old);

      assert.equal(game.restarts, 0);
      assert.equal(game.toPrimitives().seed, undefined);
    });

    test('are rejected when they do not describe a valid game', () => {
      const valid = gamePrimitives();
      const invalid = {
        'missing column': { columns: valid.columns.slice(1) },
        'missing foundation': { foundations: valid.foundations.slice(1) },
        'repeated foundation': {
          foundations: [...valid.foundations.slice(1), valid.foundations[1]],
        },
        'missing card': { stock: valid.stock.slice(1) },
        'repeated card': { stock: [...valid.stock.slice(1), valid.stock[1]] },
        'unknown draw count': { drawCount: 2 as DrawCount },
        'malformed id': { id: 'nope' },
        'malformed player id': { playerId: 'nope' },
        'fractional score': { score: 1.5 },
        'malformed start': { startedAt: 'nope' },
        'malformed end': { finishedAt: 'nope' },
        'ended before starting': { finishedAt: '2025-12-31T10:00:00.000Z' },
        'fractional seed': { seed: 1.5 },
        'seed too big': { seed: 2 ** 32 },
        'negative restarts': { restarts: -1 },
        'negative undos': { undos: -1 },
        'fractional moves': { moves: 0.5 },
        'complete but not ended': gamePrimitives({
          foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 13 },
        }),
      };

      assert.doesNotThrow(() => SolitaireKlondike.fromPrimitives(valid));
      for (const [reason, change] of Object.entries(invalid)) {
        assert.throws(
          () => SolitaireKlondike.fromPrimitives({ ...valid, ...change }),
          InvariantViolationException,
          reason,
        );
      }
    });
  });

  // Unless told otherwise, the stock of these games ends with JC QC KC, being KC the top card.
  describe('stock and waste', () => {
    test('draws one card', () => {
      const game = createGame();

      game.drawFromStock();

      assert.equal(look(game).waste, 'KC');
      assert.ok(look(game).stock.endsWith('JC QC'));
    });

    test('draws three cards, leaving the last one on top', () => {
      const game = createGame({ drawCount: 3 });

      game.drawFromStock();

      assert.equal(look(game).waste, 'KC QC JC');
      assert.ok(look(game).stock.endsWith('9C 10C'));
    });

    test('draws the cards left when there are fewer than three', () => {
      const game = createGame({ drawCount: 3 });

      for (let i = 0; i < 17; i++) {
        game.drawFromStock();
      }
      assert.equal(look(game).stock, 'AS');

      game.drawFromStock();

      assert.equal(look(game).stock, '');
      assert.ok(look(game).waste.endsWith(' AS'));
    });

    test('cannot draw from an empty stock', () => {
      const game = createGame({ restTo: 'waste' });

      assertRejected(game, () => game.drawFromStock());
    });

    test('recycles the waste so that cards come out in the same order', () => {
      const game = createGame();
      const initial = look(game);
      for (let i = 0; i < 52; i++) {
        game.drawFromStock();
      }

      game.recycleWaste();

      assert.deepEqual(look(game), initial);
    });

    test('cannot recycle while there are cards in the stock', () => {
      const game = createGame({ waste: 'AS' });

      assertRejected(game, () => game.recycleWaste());
    });

    test('cannot recycle an empty waste', () => {
      const game = createGame({
        foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 12 },
        columns: { 0: { faceUp: 'KC' } },
      });

      assertRejected(game, () => game.recycleWaste());
    });
  });

  describe('waste to column', () => {
    test('moves the top card of the waste', () => {
      const game = createGame({ columns: { 0: { faceUp: '9S' } }, waste: '2C 8H' });

      game.moveWasteToColumn(0);

      assert.equal(look(game).columns[0], '|9S 8H');
      assert.equal(look(game).waste, '2C');
    });

    test('is rejected when the card does not fit', () => {
      const game = createGame({ columns: { 0: { faceUp: '9S' } }, waste: '8H 8C' });

      assertRejected(game, () => game.moveWasteToColumn(0));
    });

    test('is rejected when the waste is empty', () => {
      const game = createGame({ columns: { 0: { faceUp: '9S' } } });

      assertRejected(game, () => game.moveWasteToColumn(0));
    });
  });

  describe('waste to foundation', () => {
    test('moves the top card to the foundation of its suit', () => {
      const game = createGame({ foundations: { hearts: 1 }, waste: '2C 2H' });

      game.moveWasteToFoundation(NOW);

      assert.equal(look(game).foundations[Suit.Hearts], 2);
      assert.equal(look(game).waste, '2C');
    });

    test('is rejected when the card does not fit', () => {
      const game = createGame({ foundations: { hearts: 1 }, waste: '2D' });

      assertRejected(game, () => game.moveWasteToFoundation(NOW));
    });

    test('is rejected when the waste is empty', () => {
      const game = createGame();

      assertRejected(game, () => game.moveWasteToFoundation(NOW));
    });
  });

  describe('column to column', () => {
    test('moves one card by default', () => {
      const game = createGame({ columns: { 0: { faceUp: '9S 8H' }, 1: { faceUp: '9C' } } });

      game.moveColumnToColumn(0, 1);

      assert.deepEqual(look(game).columns.slice(0, 2), ['|9S', '|9C 8H']);
    });

    test('moves a sequence, turning over the uncovered card', () => {
      const game = createGame({
        columns: { 0: { faceDown: 'AS 4D', faceUp: '8H 7C 6D' }, 6: { faceUp: '9C' } },
      });

      game.moveColumnToColumn(0, 6, 3);

      assert.equal(look(game).columns[0], 'AS|4D');
      assert.equal(look(game).columns[6], '|9C 8H 7C 6D');
    });

    test('moves a king to an empty column', () => {
      const game = createGame({ columns: { 0: { faceDown: 'AS', faceUp: 'KH QS' } } });

      game.moveColumnToColumn(0, 1, 2);

      assert.deepEqual(look(game).columns.slice(0, 2), ['|AS', '|KH QS']);
    });

    test('is rejected when the cards do not fit', () => {
      const game = createGame({
        columns: { 0: { faceDown: 'AS', faceUp: '8H 7C' }, 1: { faceUp: '9C' } },
      });

      assertRejected(game, () => game.moveColumnToColumn(0, 1, 1));
      assertRejected(game, () => game.moveColumnToColumn(0, 2, 2));
    });

    test('is rejected when there are not enough face up cards', () => {
      const game = createGame({
        columns: { 0: { faceDown: '8D', faceUp: '7C' }, 1: { faceUp: '9C' } },
      });

      assertRejected(game, () => game.moveColumnToColumn(0, 1, 2));
      assertRejected(game, () => game.moveColumnToColumn(2, 1));
    });

    test('is rejected onto the same column', () => {
      const game = createGame({ columns: { 0: { faceUp: 'KH QS' } } });

      assertRejected(game, () => game.moveColumnToColumn(0, 0, 1));
      assertRejected(game, () => game.moveColumnToColumn(0, 0, 2));
    });

    test('is rejected when a column does not exist', () => {
      const game = createGame({ columns: { 0: { faceUp: 'KH' } } });

      for (const index of [-1, 7, 0.5]) {
        assertRejected(game, () => game.moveColumnToColumn(0, index), DomainException);
        assertRejected(game, () => game.moveColumnToColumn(index, 1), DomainException);
      }
    });
  });

  describe('column to foundation', () => {
    test('moves the top card, turning over the uncovered one', () => {
      const game = createGame({ columns: { 3: { faceDown: '9D 5C', faceUp: 'AH' } } });

      game.moveColumnToFoundation(3, NOW);

      assert.equal(look(game).foundations[Suit.Hearts], 1);
      assert.equal(look(game).columns[3], '9D|5C');
    });

    test('is rejected when the card does not fit', () => {
      const game = createGame({ columns: { 3: { faceUp: '2H' } } });

      assertRejected(game, () => game.moveColumnToFoundation(3, NOW));
    });

    test('is rejected when the column is empty', () => {
      const game = createGame();

      assertRejected(game, () => game.moveColumnToFoundation(3, NOW));
    });
  });

  describe('foundation to column', () => {
    test('moves the top card back', () => {
      const game = createGame({ foundations: { hearts: 2 }, columns: { 0: { faceUp: '3S' } } });

      game.moveFoundationToColumn(Suit.Hearts, 0);

      assert.equal(look(game).foundations[Suit.Hearts], 1);
      assert.equal(look(game).columns[0], '|3S 2H');
    });

    test('is rejected when the card does not fit', () => {
      const game = createGame({ foundations: { hearts: 2 }, columns: { 0: { faceUp: '4S' } } });

      assertRejected(game, () => game.moveFoundationToColumn(Suit.Hearts, 0));
    });

    test('is rejected when the foundation is empty', () => {
      const game = createGame({ columns: { 0: { faceUp: '4S' } } });

      assertRejected(game, () => game.moveFoundationToColumn(Suit.Hearts, 0));
    });

    test('is rejected when the foundation does not exist', () => {
      const game = createGame();

      assertRejected(game, () => game.moveFoundationToColumn('cups' as Suit, 0), DomainException);
    });
  });

  describe('victory', () => {
    test('is reached when the last card gets to its foundation', () => {
      const game = createGame({
        foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 12 },
        columns: { 0: { faceUp: 'KC' } },
      });
      assert.equal(game.status, 'in-progress');

      game.moveColumnToFoundation(0, NOW);

      assert.equal(game.status, 'won');
    });

    test('cannot be undone', () => {
      const game = createGame({
        foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 13 },
        finishedAt: NOW,
      });

      assertRejected(game, () => game.moveFoundationToColumn(Suit.Clubs, 0));
      assert.equal(game.status, 'won');
    });
  });

  describe('finishing', () => {
    // Every card face up, in the columns or the foundations.
    const finishable = () =>
      createGame({
        score: 200,
        foundations: { spades: 10, hearts: 10, diamonds: 10, clubs: 10 },
        columns: {
          0: { faceUp: 'KS QH JC' },
          1: { faceUp: 'KH QC JD' },
          2: { faceUp: 'KC QD JS' },
          4: { faceUp: 'KD QS JH' },
        },
      });

    test('is allowed with no card left face down, in the stock nor in the waste', () => {
      assert.equal(finishable().canFinish(), true);
      assert.equal(createGame({ columns: { 0: { faceUp: 'KS' } } }).canFinish(), false);
      assert.equal(createGame({ restTo: 'waste' }).canFinish(), false);
    });

    test('sends every card to its foundation, lowest first, and wins', () => {
      const game = finishable();

      game.finish(NOW);

      assert.equal(game.status, 'won');
      assert.deepEqual(look(game).foundations, { spades: 13, hearts: 13, diamonds: 13, clubs: 13 });
      assert.deepEqual(
        game
          .getEvents()
          .filter(event => event.type === 'games.solitaire-klondike.cards-moved')
          .map(event => (event.payload as { cards: { rank: string; suit: string }[] }).cards[0])
          .map(({ rank, suit }) => `${rank}${suit[0]}`)
          .slice(0, 4),
        ['Jc', 'Jd', 'Js', 'Jh'],
      );
    });

    test('scores each card as a move to its foundation', () => {
      const game = finishable();

      game.finish(NOW);

      assert.ok(game.score >= 200 + 12 * 10);
    });

    test('is rejected while a card is still face down', () => {
      const game = createGame({ columns: { 0: { faceDown: 'AS', faceUp: 'KH' } } });

      assertRejected(game, () => game.finish(NOW));
    });
  });

  describe('legal moves', () => {
    test('come from the waste, the columns and the foundations', () => {
      const game = createGame({
        waste: '2H',
        foundations: { hearts: 1, spades: 2 },
        columns: { 0: { faceUp: '3S' }, 1: { faceDown: '5D', faceUp: '4D' } },
      });

      assert.deepEqual(game.legalMoves(), [
        { from: { type: 'waste' }, to: { type: 'foundation', suit: Suit.Hearts }, amount: 1 },
        { from: { type: 'waste' }, to: { type: 'column', index: 0 }, amount: 1 },
        {
          from: { type: 'column', index: 0 },
          to: { type: 'foundation', suit: Suit.Spades },
          amount: 1,
        },
        { from: { type: 'column', index: 0 }, to: { type: 'column', index: 1 }, amount: 1 },
      ]);
    });

    test('move runs of any length, and kings to empty columns', () => {
      const game = createGame({
        columns: {
          0: { faceDown: 'AS', faceUp: 'KH QS JH' },
          1: { faceDown: '2S', faceUp: 'KD' },
          2: { faceUp: '3S' },
          3: { faceUp: '3C' },
          4: { faceUp: '3D' },
          5: { faceUp: '3H' },
        },
      });
      const fromFirstColumn = game
        .legalMoves()
        .filter(({ from }) => from.type === 'column' && from.index === 0);

      assert.deepEqual(fromFirstColumn, [
        { from: { type: 'column', index: 0 }, to: { type: 'column', index: 1 }, amount: 2 },
        { from: { type: 'column', index: 0 }, to: { type: 'column', index: 6 }, amount: 3 },
      ]);
    });

    test('are none once the game is over', () => {
      const game = createGame({ waste: 'AH', finishedAt: NOW });

      assert.deepEqual(game.legalMoves(), []);
    });

    test('are exactly the moves the game accepts, all along random games', () => {
      for (const seed of [1, 2, 3, 4, 5]) {
        const random = seededRandom(seed);
        const game = startGame({ seed, drawCount: seed % 2 === 0 ? 3 : 1 });

        for (let turn = 0; turn < 60 && game.status === 'in-progress'; turn++) {
          const legal = game.legalMoves();
          const isListed = (move: LegalMove) =>
            legal.some(listed => withoutSuitOfTarget(listed) === withoutSuitOfTarget(move));

          for (const move of candidateMoves()) {
            assert.equal(
              succeeds(game, move),
              isListed(move),
              `seed ${seed}, turn ${turn}: ${JSON.stringify(move)}`,
            );
          }

          if (legal.length > 0 && random() < 0.6) {
            play(game, legal[Math.floor(random() * legal.length)]);
          } else if (game.toPrimitives().stock.length > 0) {
            game.drawFromStock();
          } else if (game.toPrimitives().waste.length > 0) {
            game.recycleWaste();
          }
        }
      }
    });
  });

  describe('score', () => {
    test('starts at zero', () => {
      assert.equal(startGame().score, 0);
    });

    test('grows with moves and turned over cards', () => {
      const game = createGame({
        columns: { 0: { faceDown: '5C', faceUp: 'AH' }, 1: { faceUp: '9S' } },
        waste: '2H 8D',
      });

      game.moveWasteToColumn(1);
      assert.equal(game.score, 5);

      game.moveColumnToFoundation(0, NOW);
      assert.equal(game.score, 20);

      game.moveWasteToFoundation(NOW);
      assert.equal(game.score, 30);
    });

    test('grows when moving between columns only if a card is turned over', () => {
      const game = createGame({
        columns: {
          0: { faceDown: '4D', faceUp: '8H' },
          1: { faceUp: '9C' },
          2: { faceUp: '9S' },
        },
      });

      game.moveColumnToColumn(0, 1);
      assert.equal(game.score, 5);

      game.moveColumnToColumn(1, 2);
      assert.equal(game.score, 5);
    });

    test('may drop below zero', () => {
      const game = createGame({ foundations: { hearts: 2 }, columns: { 0: { faceUp: '3S' } } });

      game.moveFoundationToColumn(Suit.Hearts, 0);

      assert.equal(game.score, -15);
    });

    test('drops when taking a card back from a foundation', () => {
      const game = createGame({
        score: 100,
        foundations: { hearts: 2 },
        columns: { 0: { faceUp: '3S' } },
      });

      game.moveFoundationToColumn(Suit.Hearts, 0);

      assert.equal(game.score, 85);
    });

    test('does not change when recycling', () => {
      const scoreAfterRecycling = (drawCount: DrawCount, score: number) => {
        const game = createGame({ drawCount, score, restTo: 'waste' });
        game.recycleWaste();
        return game.score;
      };

      assert.equal(scoreAfterRecycling(1, 150), 150);
      assert.equal(scoreAfterRecycling(3, 150), 150);
    });

    test('gets the time bonus when winning', () => {
      const game = createGame({
        score: 500,
        foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 12 },
        columns: { 0: { faceUp: 'KC' } },
      });

      game.moveColumnToFoundation(0, NOW);

      assert.equal(game.score, 500 + 10 + 233);
      assert.equal(game.toPrimitives().finishedAt, NOW.toISOString());
    });
  });

  describe('restart', () => {
    test('deals the same cards again, with no points, keeping the clock', () => {
      const original = look(startGame({ seed: 7 }));
      const game = createGame({ ...DEAD_END, seed: 7, score: 120 });

      game.restart(NOW);

      assert.deepEqual(look(game), original);
      assert.equal(game.score, 0);
      assert.equal(game.restarts, 1);
      assert.equal(game.status, 'in-progress');
      assert.equal(game.toPrimitives().startedAt, STARTED_AT.toISOString());
      assert.equal(game.toPrimitives().seed, 7);
    });

    test('counts every time', () => {
      const game = createGame({ ...DEAD_END, seed: 7, restarts: 2 });

      game.restart(NOW);

      assert.equal(game.restarts, 3);
      assert.equal(SolitaireKlondike.fromPrimitives(game.toPrimitives()).restarts, 3);
    });

    test('is only possible at a dead end', () => {
      const game = createGame({ seed: 7 });

      assert.equal(game.canRestart(), false);
      assertRejected(game, () => game.restart(NOW));
      assert.equal(createGame({ ...DEAD_END, seed: 7 }).canRestart(), true);
    });

    test('is not possible without a seed, as in games saved before seeds existed', () => {
      const game = createGame(DEAD_END);

      assert.equal(game.canRestart(), false);
      assertRejected(game, () => game.restart(NOW));
    });

    test('is not possible once the game is over', () => {
      const game = createGame({ ...DEAD_END, seed: 7, finishedAt: NOW });

      assert.equal(game.canRestart(), false);
      assertRejected(game, () => game.restart(NOW));
    });
  });

  describe('undo', () => {
    /** Plays the move on a game, returning how it was before. */
    const playOn = (game: SolitaireKlondike, move: (game: SolitaireKlondike) => void) => {
      const before = game.toPrimitives();
      move(game);
      return before;
    };

    test('is not possible before any move', () => {
      const game = startGame();

      assert.equal(game.canUndo(), false);
      assertRejected(game, () => game.undo(game.toPrimitives(), NOW));
    });

    test('puts the cards back as they were before the last move', () => {
      const game = createGame({
        moves: 0,
        columns: { 0: { faceDown: '5C', faceUp: 'AH' }, 1: { faceUp: '9S' } },
        waste: '2H 8D',
      });
      const looks = [look(game)];
      const saved = [playOn(game, it => it.moveWasteToColumn(1))];
      looks.push(look(game));
      saved.push(playOn(game, it => it.moveColumnToFoundation(0, NOW)));

      assert.equal(game.canUndo(), true);
      game.undo(saved[1], NOW);
      assert.deepEqual(look(game), looks[1]);

      game.undo(saved[0], NOW);
      assert.deepEqual(look(game), looks[0]);
      assert.equal(game.canUndo(), false);
    });

    test('takes back drawing and recycling too', () => {
      const game = createGame({ moves: 0, drawCount: 3 });
      const initial = look(game);
      const beforeDrawing = playOn(game, it => it.drawFromStock());

      game.undo(beforeDrawing, NOW);

      assert.deepEqual(look(game), initial);

      const recycling = createGame({ moves: 0, restTo: 'waste' });
      const full = look(recycling);
      const beforeRecycling = playOn(recycling, it => it.recycleWaste());

      recycling.undo(beforeRecycling, NOW);

      assert.deepEqual(look(recycling), full);
    });

    test('loses the points of the move, and 15 more each time, which add up', () => {
      const game = createGame({
        moves: 0,
        columns: { 0: { faceDown: '5C', faceUp: 'AH' }, 1: { faceUp: '9S' } },
        waste: '2H 8D',
      });
      const first = playOn(game, it => it.moveWasteToColumn(1));
      const second = playOn(game, it => it.moveColumnToFoundation(0, NOW));
      assert.equal(game.score, 20);

      game.undo(second, NOW);
      assert.equal(game.score, 5 - 15);

      game.undo(first, NOW);
      assert.equal(game.score, -30);

      // Played again and taken back again, the earlier undos are not forgiven.
      const again = playOn(game, it => it.moveWasteToColumn(1));
      assert.equal(game.score, -25);
      game.undo(again, NOW);
      assert.equal(game.score, -45);
      assert.equal(game.undos, 3);
    });

    test('keeps the clock, the restarts and the undos', () => {
      const game = createGame({ moves: 0, seed: 7, restarts: 2, undos: 4 });
      const before = playOn(game, it => it.drawFromStock());

      game.undo(before, NOW);

      const primitives = game.toPrimitives();
      assert.equal(primitives.startedAt, STARTED_AT.toISOString());
      assert.equal(primitives.seed, 7);
      assert.equal(game.restarts, 2);
      assert.equal(game.undos, 5);
      assert.equal(SolitaireKlondike.fromPrimitives(primitives).undos, 5);
    });

    test('cannot go back past a restart', () => {
      const game = createGame({ ...DEAD_END, seed: 7, moves: 3 });

      game.restart(NOW);

      assert.equal(game.canUndo(), false);
    });

    test('is rejected with a state that is not the one before the last move', () => {
      const game = createGame({ moves: 0, drawCount: 3 });
      const beforeFirst = playOn(game, it => it.drawFromStock());
      const beforeSecond = playOn(game, it => it.drawFromStock());

      assertRejected(game, () => game.undo(beforeFirst, NOW));
      assertRejected(game, () => game.undo({ ...beforeSecond, id: gamePrimitives().id }, NOW));
      assertRejected(game, () => game.undo({ ...beforeSecond, restarts: 1 }, NOW));
      assert.doesNotThrow(() => game.undo(beforeSecond, NOW));
    });

    test('is not possible once the game is over', () => {
      const game = createGame({ moves: 0, waste: 'KS', score: 10 });
      const before = playOn(game, it => it.moveWasteToColumn(0));
      game.abandon(NOW);

      assert.equal(game.canUndo(), false);
      assertRejected(game, () => game.undo(before, NOW));
    });
  });

  describe('abandonment', () => {
    test('ends the game keeping its score', () => {
      const game = createGame({ score: 50 });

      game.abandon(NOW);

      assert.equal(game.status, 'abandoned');
      assert.equal(game.score, 50);
      assert.equal(game.toPrimitives().finishedAt, NOW.toISOString());
      assert.equal(SolitaireKlondike.fromPrimitives(game.toPrimitives()).status, 'abandoned');
    });

    test('prevents any other move', () => {
      const setup = {
        finishedAt: NOW,
        foundations: { hearts: 1 },
        columns: {
          0: { faceUp: 'AS' },
          1: { faceUp: '2D' },
          2: { faceUp: '9S' },
          3: { faceUp: '2C' },
        },
      };
      const game = createGame({ ...setup, waste: '8H' });
      const playable = createGame({ ...setup, waste: '2H' });
      const recyclable = createGame({ ...setup, restTo: 'waste' });

      assertRejected(game, () => game.drawFromStock());
      assertRejected(recyclable, () => recyclable.recycleWaste());
      assertRejected(game, () => game.moveWasteToColumn(2));
      assertRejected(playable, () => playable.moveWasteToFoundation(NOW));
      assertRejected(game, () => game.moveColumnToColumn(0, 1));
      assertRejected(game, () => game.moveColumnToFoundation(0, NOW));
      assertRejected(game, () => game.moveFoundationToColumn(Suit.Hearts, 3));
      assertRejected(game, () => game.abandon(NOW));
    });

    test('is not possible once won', () => {
      const game = createGame({
        foundations: { spades: 13, hearts: 13, diamonds: 13, clubs: 13 },
        finishedAt: NOW,
      });

      assertRejected(game, () => game.abandon(NOW));
    });
  });

  test('cannot end before it starts', () => {
    const game = createGame({ columns: { 0: { faceUp: 'AS' } }, waste: 'AH' });

    for (const now of [new Date(STARTED_AT.getTime() - 1), new Date('nope')]) {
      assertRejected(game, () => game.abandon(now), InvariantViolationException);
      assertRejected(game, () => game.moveColumnToFoundation(0, now), InvariantViolationException);
      assertRejected(game, () => game.moveWasteToFoundation(now), InvariantViolationException);
    }
  });

  test('stays valid whatever the player attempts', () => {
    const suits = Object.values(Suit);

    for (const drawCount of [1, 3] as const) {
      for (let seed = 1; seed <= 20; seed++) {
        const random = seededRandom(seed);
        const upTo = (max: number) => Math.floor(random() * max);
        const game = startGame({ drawCount, seed });
        const moves = [
          () => game.drawFromStock(),
          () => game.recycleWaste(),
          () => game.moveWasteToColumn(upTo(7)),
          () => game.moveWasteToFoundation(NOW),
          () => game.moveColumnToColumn(upTo(7), upTo(7), 1 + upTo(4)),
          () => game.moveColumnToFoundation(upTo(7), NOW),
          () => game.moveFoundationToColumn(suits[upTo(4)], upTo(7)),
        ];

        for (let i = 0; i < 300; i++) {
          const before = game.toPrimitives();

          try {
            moves[upTo(moves.length)]();
          } catch (error) {
            assert.ok(error instanceof IllegalMoveException, String(error));
            assert.deepEqual(game.toPrimitives(), before);
          }

          // Restoring a game checks all of its invariants.
          SolitaireKlondike.fromPrimitives(game.toPrimitives());
        }
      }
    }
  });
});
