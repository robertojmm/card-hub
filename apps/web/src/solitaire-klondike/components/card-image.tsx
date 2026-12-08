import type { Card, Rank, Suit } from '../types';

const SUITS: Record<Suit, string> = {
  spades: 'picas',
  hearts: 'corazones',
  diamonds: 'diamantes',
  clubs: 'tréboles',
};
const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_NAMES: Partial<Record<Rank, string>> = { A: 'As', J: 'Jota', Q: 'Reina', K: 'Rey' };

const BACK_URL = '/cards/back.svg';
const CLASS_NAME =
  'block h-(--card-height) w-(--card-width) max-w-none rounded-[5%/3.6%] shadow-md ring-1 ring-black/25';

export function CardImage({ card: { rank, suit } }: { card: Card }) {
  return (
    <img
      src={createUrl(rank, suit)}
      alt={`${RANK_NAMES[rank] ?? rank} de ${SUITS[suit]}`}
      draggable={false}
      className={CLASS_NAME}
    />
  );
}

export function CardBack() {
  return <img src={BACK_URL} alt="" draggable={false} className={CLASS_NAME} />;
}

/** Otherwise, cards would flicker the first time they are turned over. */
export function preloadCards(): void {
  for (const suit of Object.keys(SUITS) as Suit[]) {
    for (const rank of RANKS) {
      new Image().src = createUrl(rank, suit);
    }
  }
}

function createUrl(rank: Rank, suit: Suit): string {
  return `/cards/${rank}-${suit}.svg`;
}
