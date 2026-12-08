import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { InvariantViolationException } from '@card-games/domain-driven-design-domain';

import { IllegalMoveException } from '../exceptions';
import { card, cards, codes } from '../test-support/cards';
import { Column } from './column.entity';

const createColumn = (faceDown: string, faceUp: string) =>
  new Column({ id: 'column', faceDown: cards(faceDown), faceUp: cards(faceUp) });

const look = (column: Column) => {
  const { faceDown, faceUp } = column.toPrimitives();

  return `${codes(faceDown)}|${codes(faceUp)}`;
};

describe('Column', () => {
  test('is dealt with only the last card face up', () => {
    assert.equal(look(Column.deal('column', cards('2S 5H KD'))), '2S 5H|KD');
    assert.equal(look(Column.deal('column', cards('2S'))), '|2S');
  });

  test('cannot leave its top card face down', () => {
    assert.throws(() => createColumn('2S', ''), InvariantViolationException);
  });

  test('cannot have face up cards out of sequence', () => {
    assert.throws(() => createColumn('', '9S 8C'), InvariantViolationException);
  });

  test('takes the topmost cards keeping their order', () => {
    const column = createColumn('2S', '9S 8H 7C');

    const { cards: taken, turnedOver } = column.take(2);

    assert.equal(codes(taken), '8H 7C');
    assert.equal(turnedOver, undefined);
    assert.equal(look(column), '2S|9S');
  });

  test('turns over the uncovered card', () => {
    const column = createColumn('2S 5H', '9S 8H');

    const { turnedOver } = column.take(2);

    assert.ok(turnedOver?.isEqualTo(card('5H')));
    assert.equal(look(column), '2S|5H');
  });

  test('is left empty when its last card is taken', () => {
    const column = createColumn('', '9S');

    column.take(1);

    assert.equal(look(column), '|');
  });

  test('refuses to take face down cards or invalid amounts', () => {
    const column = createColumn('2S', '9S 8H');

    for (const amount of [3, 0, -1, 1.5]) {
      assert.throws(() => column.take(amount), IllegalMoveException);
    }
    assert.equal(look(column), '2S|9S 8H');
  });

  test('accepts cards that continue its sequence', () => {
    const column = createColumn('2S', '9S');

    column.place(cards('8H 7C'));

    assert.equal(look(column), '2S|9S 8H 7C');
  });

  test('refuses cards that do not continue its sequence', () => {
    const column = createColumn('2S', '9S');

    for (const wrong of ['8C', '7H', '10H', '8H 7D', '']) {
      assert.throws(() => column.place(cards(wrong)), IllegalMoveException, wrong);
    }
    assert.equal(look(column), '2S|9S');
  });

  test('accepts only kings when empty', () => {
    const column = createColumn('', '');

    assert.throws(() => column.place(cards('QH')), IllegalMoveException);

    column.place(cards('KS QH'));

    assert.equal(look(column), '|KS QH');
  });
});
