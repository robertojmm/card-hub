import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InvariantViolationException } from '@card-games/domain-driven-design-domain';
import { Suit } from '@card-games/playing-cards';

import { IllegalMoveException } from '../exceptions';
import { card, cards, codes } from '../test-support/cards';
import { Foundation } from './foundation.entity';

describe('Foundation', () => {
  test('starts with the ace of its suit', () => {
    const foundation = new Foundation(Suit.Hearts);

    assert.throws(() => foundation.place(card('2H')), IllegalMoveException);
    assert.throws(() => foundation.place(card('AS')), IllegalMoveException);

    foundation.place(card('AH'));

    assert.equal(codes(foundation.getCards()), 'AH');
  });

  test('ascends one rank at a time within its suit', () => {
    const foundation = new Foundation(Suit.Hearts, cards('AH'));

    assert.throws(() => foundation.place(card('3H')), IllegalMoveException);
    assert.throws(() => foundation.place(card('2D')), IllegalMoveException);

    foundation.place(card('2H'));

    assert.equal(codes(foundation.getCards()), 'AH 2H');
  });

  test('is complete once it reaches the king', () => {
    const foundation = new Foundation(Suit.Hearts, cards('AH 2H 3H 4H 5H 6H 7H 8H 9H 10H JH QH'));

    assert.ok(!foundation.isComplete());

    foundation.place(card('KH'));

    assert.ok(foundation.isComplete());
  });

  test('takes its top card', () => {
    const foundation = new Foundation(Suit.Hearts, cards('AH 2H'));

    assert.ok(foundation.take().isEqualTo(card('2H')));
    assert.equal(codes(foundation.getCards()), 'AH');
  });

  test('has nothing to take when empty', () => {
    assert.throws(() => new Foundation(Suit.Hearts).take(), IllegalMoveException);
  });

  test('cannot be built with cards out of sequence', () => {
    for (const wrong of ['2H', 'AH 3H', 'AS', 'AH 2D']) {
      assert.throws(() => new Foundation(Suit.Hearts, cards(wrong)), InvariantViolationException);
    }
  });
});
