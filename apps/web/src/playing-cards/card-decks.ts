import { createStoredSetting } from '../settings/stored-setting';
import type { Rank, Suit } from './types';

export const CARD_DECKS = {
  classic: { extension: 'svg', hasBack: true },
  ornamental: { extension: 'svg', hasBack: false },
  'deck-builder': { extension: 'webp', hasBack: true },
} as const;

export type CardDeck = keyof typeof CARD_DECKS;

const DEFAULT_DECK: CardDeck = 'classic';

const cardDeckSetting = createStoredSetting<CardDeck>(
  'cardDeck',
  DEFAULT_DECK,
  stored => stored in CARD_DECKS,
);

export const setCardDeck = cardDeckSetting.set;

/** The deck the player picked, kept in this browser. */
export const useCardDeck = cardDeckSetting.use;

export function cardUrl(deck: CardDeck, rank: Rank, suit: Suit): string {
  return `/cards/${deck}/${rank}-${suit}.${CARD_DECKS[deck].extension}`;
}

/** Decks without a back of their own use the classic one. */
export function backUrl(deck: CardDeck): string {
  const withBack = CARD_DECKS[deck].hasBack ? deck : DEFAULT_DECK;

  return `/cards/${withBack}/back.${CARD_DECKS[withBack].extension}`;
}
