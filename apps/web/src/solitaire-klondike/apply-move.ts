import type { Card } from '../playing-cards/types';
import type { Game, Move, MoveSource } from './types';

/** Moves the cards without checking the rules, to show the move while the API decides. */
export function applyMove(game: Game, { from, to, amount }: Move): Game {
  const next = structuredClone(game);
  const cards = getCards(next, from).splice(-amount);
  const target =
    to.type === 'column'
      ? next.columns[to.index].faceUp
      : next.foundations.find(foundation => foundation.suit === cards[0]?.suit)?.cards;

  target?.push(...cards);

  return next;
}

function getCards(game: Game, source: MoveSource): Card[] {
  switch (source.type) {
    case 'waste':
      return game.waste;
    case 'column':
      return game.columns[source.index].faceUp;
    case 'foundation':
      return game.foundations.find(foundation => foundation.suit === source.suit)?.cards ?? [];
  }
}
