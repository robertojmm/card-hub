import type { Translations } from '../i18n/locales/es';
import type { Card, Rank, Suit } from '../playing-cards/types';
import type { FanEntrance } from './components/fan-entrances';

interface CatalogEntry {
  path: string;
  /** Where its name and description are, in the translations. */
  textKey: keyof Translations['catalog']['games'];
  tags: (keyof Translations['catalog']['tags'])[];
  cards: Card[];
  /** How its cards come in; without it, they rise one by one. */
  entrance?: FanEntrance;
}

/** How each game of the API is presented. Those missing here cannot be played yet. */
export const CATALOG: Record<string, CatalogEntry | undefined> = {
  'solitaire-klondike': {
    path: '/solitaire-klondike',
    textKey: 'solitaireKlondike',
    tags: ['onePlayer', 'frenchDeck'],
    cards: [card('10', 'hearts'), card('J', 'spades'), card('Q', 'hearts'), card('K', 'spades')],
    entrance: 'solitaire-column',
  },
};

/** The last one is dealt last, and lies on top of the others. */
export const HERO_CARDS: Card[] = [
  card('10', 'spades'),
  card('J', 'diamonds'),
  card('Q', 'clubs'),
  card('K', 'hearts'),
  card('A', 'spades'),
];

function card(rank: Rank, suit: Suit): Card {
  return { id: `${rank}-${suit}`, rank, suit };
}
