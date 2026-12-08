import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { DomainException } from '@card-games/domain-driven-design-domain';

import { Rank, Suit } from '../enums';
import { Card } from '../value-objects';
import { Deck } from './deck.entity';

const ace = new Card({ rank: Rank.Ace, suit: Suit.Spades });
const two = new Card({ rank: Rank.Two, suit: Suit.Spades });
const three = new Card({ rank: Rank.Three, suit: Suit.Spades });

const createDeck = () => new Deck([ace, two, three]);

// Compared by id: deepEqual does not see the props of value objects, so any two cards look equal.
const assertCards = (actual: Card[], expected: Card[]) =>
  assert.deepEqual(
    actual.map(card => card.id),
    expected.map(card => card.id),
  );

describe('Deck', () => {
  test('shuffles according to the random source, keeping every card', () => {
    const deck = createDeck();

    deck.shuffle(() => 0);

    // i=2 swaps with 0: [three, two, ace]; i=1 swaps with 0: [two, three, ace]
    assertCards(deck.getCards(), [two, three, ace]);
  });

  test('draws from the top', () => {
    const deck = createDeck();

    assert.equal(deck.drawNextCard(), three);
    assertCards(deck.drawNextCards(2), [two, ace]);
    assert.ok(deck.isEmpty());
  });

  test('draws nothing when asked for zero cards', () => {
    const deck = createDeck();

    assertCards(deck.drawNextCards(0), []);
    assert.equal(deck.remainingCards, 3);
  });

  test('draws a single card from the random position', () => {
    const deck = createDeck();

    assert.equal(
      deck.drawRandomCard(() => 0.5),
      two,
    );
    assertCards(deck.getCards(), [ace, three]);
  });

  test('draws several random cards without repeating', () => {
    const deck = createDeck();

    assertCards(
      deck.drawRandomCards(2, () => 0),
      [ace, two],
    );
    assertCards(deck.getCards(), [three]);
  });

  test('refuses to draw invalid amounts, leaving the deck untouched', () => {
    const deck = createDeck();

    for (const amount of [4, -1, 1.5, Number.NaN]) {
      assert.throws(() => deck.drawNextCards(amount), DomainException);
      assert.throws(() => deck.drawRandomCards(amount), DomainException);
    }
    assert.equal(deck.remainingCards, 3);
  });

  test('refuses to draw when empty', () => {
    assert.throws(() => new Deck([]).drawNextCard(), DomainException);
    assert.throws(() => new Deck([]).drawRandomCard(), DomainException);
  });

  test('is isolated from the arrays it receives and returns', () => {
    const cards = [ace, two];
    const deck = new Deck(cards);

    cards.pop();
    deck.getCards().pop();

    assert.equal(deck.remainingCards, 2);
  });
});
