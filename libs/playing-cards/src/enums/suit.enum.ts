export const Suit = {
  Spades: 'spades',
  Hearts: 'hearts',
  Diamonds: 'diamonds',
  Clubs: 'clubs',
} as const;

export type Suit = (typeof Suit)[keyof typeof Suit];
