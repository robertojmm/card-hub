import { createStoredSetting } from '../settings/stored-setting';
import type { Rank, Suit } from './types';

/**
 * Every deck comes as WebP, drawn at twice the size cards are shown at during a game: browsers
 * draw them much faster than SVG as cards move, turn and scale. Some also keep the SVG they were
 * drawn from, for cards shown large and still, which stay sharp at any size.
 */
export const CARD_DECKS = {
  classic: { hasBack: true, hasVector: true },
  ornamental: { hasBack: false, hasVector: true },
  'deck-builder': { hasBack: true, hasVector: false },
} as const;

export type CardDeck = keyof typeof CARD_DECKS;

/** Raster (WebP) or vector (SVG) images. */
export type CardFormat = 'raster' | 'vector';

const DEFAULT_DECK: CardDeck = 'classic';

const cardDeckSetting = createStoredSetting<CardDeck>(
  'cardDeck',
  DEFAULT_DECK,
  stored => stored in CARD_DECKS,
);

export const setCardDeck = cardDeckSetting.set;

/** The deck the player picked, kept in this browser. */
export const useCardDeck = cardDeckSetting.use;

export function cardUrl(
  deck: CardDeck,
  rank: Rank,
  suit: Suit,
  format: CardFormat = 'raster',
): string {
  return `/cards/${deck}/${rank}-${suit}.${extension(deck, format)}`;
}

/** Decks without a back of their own use the classic one. */
export function backUrl(deck: CardDeck, format: CardFormat = 'raster'): string {
  const withBack = CARD_DECKS[deck].hasBack ? deck : DEFAULT_DECK;

  return `/cards/${withBack}/back.${extension(withBack, format)}`;
}

function extension(deck: CardDeck, format: CardFormat): string {
  return format === 'vector' && CARD_DECKS[deck].hasVector ? 'svg' : 'webp';
}
