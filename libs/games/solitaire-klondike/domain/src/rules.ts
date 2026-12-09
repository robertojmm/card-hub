import type { Nullish } from '@card-hub/custom-types';
import { type Card, Rank } from '@card-hub/playing-cards';

/** In Klondike aces are always low. Other games may order ranks differently. */
const RANK_VALUES: Record<Rank, number> = {
  [Rank.Ace]: 1,
  [Rank.Two]: 2,
  [Rank.Three]: 3,
  [Rank.Four]: 4,
  [Rank.Five]: 5,
  [Rank.Six]: 6,
  [Rank.Seven]: 7,
  [Rank.Eight]: 8,
  [Rank.Nine]: 9,
  [Rank.Ten]: 10,
  [Rank.Jack]: 11,
  [Rank.Queen]: 12,
  [Rank.King]: 13,
};

export function rankValue(card: Card): number {
  return RANK_VALUES[card.rank];
}

/** Columns are built downwards, alternating colors. */
export function canFollowInColumn(upper: Card, lower: Card): boolean {
  return upper.color !== lower.color && rankValue(upper) === rankValue(lower) + 1;
}

export function isColumnSequence(cards: readonly Card[]): boolean {
  return cards.every((card, index) => index === 0 || canFollowInColumn(cards[index - 1], card));
}

/** Onto the top card of a column, or onto an empty column if it is a king. */
export function canPlaceOnColumn(top: Nullish<Card>, card: Card): boolean {
  return top ? canFollowInColumn(top, card) : card.rank === Rank.King;
}

/** Foundations take the next rank of their suit, from the ace up. */
export function canPlaceOnFoundation(cardsInFoundation: number, card: Card): boolean {
  return rankValue(card) === cardsInFoundation + 1;
}
