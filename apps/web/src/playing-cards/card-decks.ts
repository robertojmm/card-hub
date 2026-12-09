import { useSyncExternalStore } from 'react';

import type { Rank, Suit } from './types';

export const CARD_DECKS = {
  classic: { extension: 'svg', hasBack: true },
  ornamental: { extension: 'svg', hasBack: false },
  'deck-builder': { extension: 'webp', hasBack: true },
} as const;

export type CardDeck = keyof typeof CARD_DECKS;

const DEFAULT_DECK: CardDeck = 'classic';
const STORAGE_KEY = 'cardDeck';
const listeners = new Set<() => void>();

export function getCardDeck(): CardDeck {
  const stored = readStorage();

  return stored && stored in CARD_DECKS ? (stored as CardDeck) : DEFAULT_DECK;
}

export function setCardDeck(deck: CardDeck): void {
  try {
    localStorage.setItem(STORAGE_KEY, deck);
  } catch {
    // Private browsing may forbid it: the deck then lasts until the page is closed.
  }
  current = deck;
  for (const listener of listeners) {
    listener();
  }
}

/** The deck the player picked, kept in this browser. */
export function useCardDeck(): CardDeck {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => DEFAULT_DECK,
  );
}

export function cardUrl(deck: CardDeck, rank: Rank, suit: Suit): string {
  return `/cards/${deck}/${rank}-${suit}.${CARD_DECKS[deck].extension}`;
}

/** Decks without a back of their own use the classic one. */
export function backUrl(deck: CardDeck): string {
  const withBack = CARD_DECKS[deck].hasBack ? deck : DEFAULT_DECK;

  return `/cards/${withBack}/back.${CARD_DECKS[withBack].extension}`;
}

let current: CardDeck = typeof window === 'undefined' ? DEFAULT_DECK : getCardDeck();

function subscribe(listener: () => void): () => void {
  // Picked in another tab.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      current = getCardDeck();
      listener();
    }
  };

  listeners.add(listener);
  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function readStorage(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
