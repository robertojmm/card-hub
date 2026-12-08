import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { DomainException } from '@card-games/domain-driven-design-domain';

import { Rank, Suit } from '../enums';
import { Card } from '../value-objects';
import { Pile } from './pile.entity';

const ace = new Card({ rank: Rank.Ace, suit: Suit.Spades });
const two = new Card({ rank: Rank.Two, suit: Suit.Spades });
const three = new Card({ rank: Rank.Three, suit: Suit.Spades });

const createPile = (cards = [ace, two, three]) => new Pile({ id: 'pile', cards });

// Compared by id: deepEqual does not see the props of value objects, so any two cards look equal.
const assertCards = (actual: Card[], expected: Card[]) =>
  assert.deepEqual(
    actual.map(card => card.id),
    expected.map(card => card.id),
  );

describe('Pile', () => {
  test('draws from the top', () => {
    const pile = createPile();

    assert.equal(pile.drawCard(), three);
    assertCards(pile.drawCards(2), [two, ace]);
    assert.ok(pile.isEmpty());
  });

  test('refuses to draw invalid amounts, leaving the pile untouched', () => {
    const pile = createPile();

    for (const amount of [4, -1, 1.5, Number.NaN]) {
      assert.throws(() => pile.drawCards(amount), DomainException);
    }
    assert.equal(pile.remainingCards, 3);
  });

  test('adds cards to the top by default', () => {
    const pile = createPile([ace]);

    pile.addCard(two);

    assertCards(pile.getCards(), [ace, two]);
  });

  test('adds cards to the bottom', () => {
    const pile = createPile([ace]);

    pile.addCard(two, 'bottom');

    assertCards(pile.getCards(), [two, ace]);
  });

  test('leaves the last of several added cards on top', () => {
    const pile = createPile([ace]);

    pile.addCards([two, three]);

    assert.equal(pile.checkTopCard(), three);
  });

  test('checks the top card without drawing it', () => {
    const pile = createPile();

    assert.equal(pile.checkTopCard(), three);
    assert.equal(pile.remainingCards, 3);
  });

  test('refuses to draw or check the top card when empty', () => {
    assert.throws(() => createPile([]).drawCard(), DomainException);
    assert.throws(() => createPile([]).checkTopCard(), DomainException);
  });

  test('is isolated from the arrays it receives and returns', () => {
    const cards = [ace, two];
    const pile = createPile(cards);

    cards.pop();
    pile.getCards().pop();

    assert.equal(pile.remainingCards, 2);
  });
});
