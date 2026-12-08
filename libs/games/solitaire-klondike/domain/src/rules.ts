import { type Card, Rank } from '@card-games/playing-cards';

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
