import { Card, type CardPrimitives, type Rank, Suit } from '@card-games/playing-cards';

const SUITS: Record<string, Suit> = {
  S: Suit.Spades,
  H: Suit.Hearts,
  D: Suit.Diamonds,
  C: Suit.Clubs,
};

/** Parses cards written as rank + suit initial: `cards('KS 10H')`. */
export function cards(codes: string): Card[] {
  return codes
    .split(' ')
    .filter(Boolean)
    .map(code => new Card({ rank: code.slice(0, -1) as Rank, suit: SUITS[code.slice(-1)] }));
}

export function card(code: string): Card {
  return cards(code)[0];
}

/** The opposite of `cards`. */
export function codes(list: readonly CardPrimitives[]): string {
  return list.map(({ rank, suit }) => `${rank}${suit[0].toUpperCase()}`).join(' ');
}
