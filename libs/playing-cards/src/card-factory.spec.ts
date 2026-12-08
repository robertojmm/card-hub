import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { CardFactory } from './card-factory';

describe('CardFactory', () => {
  test('creates a standard deck with 52 different cards', () => {
    const cards = CardFactory.createStandardDeck().getCards();

    assert.equal(cards.length, 52);
    assert.equal(new Set(cards.map(card => card.id)).size, 52);
  });
});
