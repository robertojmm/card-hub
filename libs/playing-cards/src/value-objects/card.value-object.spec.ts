import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InvariantViolationException } from '@card-games/domain-driven-design-domain';

import { Color, Rank, Suit } from '../enums';
import { Card } from './card.value-object';

describe('Card', () => {
  test('is equal to another card with the same rank and suit', () => {
    const card = new Card({ rank: Rank.Ace, suit: Suit.Spades });

    assert.ok(card.isEqualTo(new Card({ suit: Suit.Spades, rank: Rank.Ace })));
    assert.ok(!card.isEqualTo(new Card({ rank: Rank.Two, suit: Suit.Spades })));
    assert.ok(!card.isEqualTo(new Card({ rank: Rank.Ace, suit: Suit.Hearts })));
  });

  test('is identified by its rank and suit', () => {
    assert.equal(new Card({ rank: Rank.Ten, suit: Suit.Hearts }).id, '10-hearts');
  });

  test('takes its color from the suit', () => {
    const colorOf = (suit: Suit) => new Card({ rank: Rank.Ace, suit }).color;

    assert.equal(colorOf(Suit.Spades), Color.Black);
    assert.equal(colorOf(Suit.Clubs), Color.Black);
    assert.equal(colorOf(Suit.Hearts), Color.Red);
    assert.equal(colorOf(Suit.Diamonds), Color.Red);
  });

  test('can be rebuilt from its primitives', () => {
    const card = new Card({ rank: Rank.Ten, suit: Suit.Diamonds });

    assert.ok(new Card(card.toPrimitives()).isEqualTo(card));
  });

  test('rejects unknown ranks and suits', () => {
    assert.throws(
      () => new Card({ rank: '11' as Rank, suit: Suit.Clubs }),
      InvariantViolationException,
    );
    assert.throws(
      () => new Card({ rank: Rank.Ace, suit: 'cups' as Suit }),
      InvariantViolationException,
    );
  });
});
