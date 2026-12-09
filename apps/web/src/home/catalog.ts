import type { Translations } from '../i18n/locales/es';
import type { Card, Rank, Suit } from '../playing-cards/types';

interface CatalogEntry {
  path: string;
  /** Where its name and description are, in the translations. */
  textKey: keyof Translations['catalog']['games'];
  tags: (keyof Translations['catalog']['tags'])[];
  cards: Card[];
}

/** How each game of the API is presented. Those missing here cannot be played yet. */
export const CATALOG: Record<string, CatalogEntry | undefined> = {
  'solitaire-klondike': {
    path: '/solitaire-klondike',
    textKey: 'solitaireKlondike',
    tags: ['onePlayer', 'frenchDeck'],
    cards: [card('10', 'hearts'), card('J', 'spades'), card('Q', 'hearts'), card('K', 'spades')],
  },
};

export const HERO_CARDS: Card[] = [
  card('A', 'spades'),
  card('K', 'hearts'),
  card('Q', 'clubs'),
  card('J', 'diamonds'),
  card('10', 'spades'),
];

function card(rank: Rank, suit: Suit): Card {
  return { id: `${rank}-${suit}`, rank, suit };
}
