import { useTranslation } from 'react-i18next';

import type { Translations } from '../i18n/locales/es';
import { backUrl, type CardDeck, type CardFormat, cardUrl, useCardDeck } from './card-decks';
import type { Card, Rank, Suit } from './types';

type NamedRank = keyof Translations['cards']['ranks'];

const SUITS: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const NAMED_RANKS: Rank[] = ['A', 'J', 'Q', 'K'] satisfies NamedRank[];

const CLASS_NAME =
  'block h-(--card-height) w-(--card-width) max-w-none rounded-[5%/3.6%] shadow-md ring-1 ring-black/25';

interface CardImageProps {
  card: Card;
  /** Vector only for cards shown large and still: it is slow to draw cards that move. */
  format?: CardFormat;
}

export function CardImage({ card: { rank, suit }, format = 'raster' }: CardImageProps) {
  const { t } = useTranslation();
  const deck = useCardDeck();
  const rankName = isNamed(rank) ? t(`cards.ranks.${rank}`) : rank;

  return (
    <img
      src={cardUrl(deck, rank, suit, format)}
      alt={t('cards.name', { rank: rankName, suit: t(`cards.suits.${suit}`) })}
      draggable={false}
      className={CLASS_NAME}
    />
  );
}

export function CardBack() {
  return <img src={backUrl(useCardDeck())} alt="" draggable={false} className={CLASS_NAME} />;
}

const loading = new Map<CardDeck, Promise<void>>();

/**
 * Loads and decodes every card of the deck, once. Otherwise, cards would flicker the first time
 * they are turned over, and the frame that first shows one could be late while the browser
 * decodes it. Settles when all of them are ready, or have failed: a card that fails here gets
 * another chance when shown.
 */
export function preloadCards(deck: CardDeck): Promise<void> {
  const known = loading.get(deck);
  if (known) {
    return known;
  }

  const urls = [
    backUrl(deck),
    ...SUITS.flatMap(suit => RANKS.map(rank => cardUrl(deck, rank, suit))),
  ];
  const ready = Promise.allSettled(
    urls.map(url => {
      const image = new Image();
      image.src = url;
      return image.decode();
    }),
  ).then(() => undefined);
  loading.set(deck, ready);

  return ready;
}

function isNamed(rank: Rank): rank is NamedRank {
  return NAMED_RANKS.includes(rank);
}
