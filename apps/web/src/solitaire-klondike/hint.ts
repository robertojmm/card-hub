import type { Game, Hint } from './types';

/** What a hint points out on the board: the cards to play and where they go, or the stock. */
export interface PointedOut {
  cardIds?: string[];
  stock?: boolean;
  /** The id of the pile where the cards go. */
  target?: string;
}

export function pointedOutBy(game: Game, hint: Hint): PointedOut {
  if (hint.type !== 'move') {
    return { stock: true };
  }

  const { from, to, amount } = hint.move;
  const pile =
    from.type === 'waste'
      ? game.waste
      : from.type === 'column'
        ? game.columns[from.index].faceUp
        : (game.foundations.find(({ suit }) => suit === from.suit)?.cards ?? []);
  const cards = pile.slice(-amount);
  const target = to.type === 'column' ? `column-${to.index}` : `foundation-${cards[0]?.suit}`;

  return { cardIds: cards.map(({ id }) => id), target };
}
