import { useTranslation } from 'react-i18next';

import type { Translations } from '../i18n/locales/es';
import { backUrl, type CardDeck, cardUrl, useCardDeck } from './card-decks';
import type { Card, Rank, Suit } from './types';

type NamedRank = keyof Translations['cards']['ranks'];

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NAMED_RANKS: Rank[] = ['A', 'J', 'Q', 'K'] satisfies NamedRank[];

const CLASS_NAME =
  'block h-(--card-height) w-(--card-width) max-w-none rounded-[5%/3.6%] shadow-md ring-1 ring-black/25';

export function CardImage({ card: { rank, suit } }: { card: Card }) {
  const { t } = useTranslation();
  const deck = useCardDeck();
  const rankName = isNamed(rank) ? t(`cards.ranks.${rank}`) : rank;

  return (
    <img
      src={cardUrl(deck, rank, suit)}
      alt={t('cards.name', { rank: rankName, suit: t(`cards.suits.${suit}`) })}
      draggable={false}
      className={CLASS_NAME}
    />
  );
}

export function CardBack() {
  return <img src={backUrl(useCardDeck())} alt="" draggable={false} className={CLASS_NAME} />;
}

/** Otherwise, cards would flicker the first time they are turned over. */
export function preloadCards(deck: CardDeck): void {
  new Image().src = backUrl(deck);

  for (const suit of SUITS) {
    for (const rank of RANKS) {
      new Image().src = cardUrl(deck, rank, suit);
    }
  }
}

function isNamed(rank: Rank): rank is NamedRank {
  return NAMED_RANKS.includes(rank);
}
