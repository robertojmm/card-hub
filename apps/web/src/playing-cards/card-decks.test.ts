import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { backUrl, cardUrl } from './card-decks';

describe('card decks', () => {
  test('find each card in the folder of its deck', () => {
    assert.equal(cardUrl('classic', 'K', 'spades'), '/cards/classic/K-spades.webp');
    assert.equal(cardUrl('classic', 'K', 'spades', 'vector'), '/cards/classic/K-spades.svg');
    assert.equal(cardUrl('deck-builder', '10', 'hearts'), '/cards/deck-builder/10-hearts.webp');
  });

  test('borrow the classic back when they have none', () => {
    assert.equal(backUrl('deck-builder'), '/cards/deck-builder/back.webp');
    assert.equal(backUrl('ornamental'), '/cards/classic/back.webp');
    assert.equal(backUrl('ornamental', 'vector'), '/cards/classic/back.svg');
    // Decks with no SVG stay as they are.
    assert.equal(backUrl('deck-builder', 'vector'), '/cards/deck-builder/back.webp');
  });
});
