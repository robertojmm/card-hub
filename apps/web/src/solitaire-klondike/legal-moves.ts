import type { Game, Move, MoveSource, MoveTarget } from './types';

/*
 * The rules are the API's: it lists the moves they allow with each game it sends. The board
 * only picks among them.
 */

export function isLegal(game: Game, move: Move): boolean {
  return game.legalMoves.some(
    legal =>
      keyOf(legal.from) === keyOf(move.from) &&
      keyOf(legal.to) === keyOf(move.to) &&
      legal.amount === move.amount,
  );
}

/**
 * Where the cards go with a click: to their foundation if they can, or else to the first
 * column that takes them, counting from the next one. Empty columns come last, as they are
 * worth more for kings yet to come.
 */
export function pickMove(game: Game, from: MoveSource, amount: number): Move | undefined {
  const start = from.type === 'column' ? from.index + 1 : 0;
  const order = (move: Move) => {
    if (move.to.type === 'foundation') {
      return -1;
    }

    const distance = (move.to.index - start + game.columns.length) % game.columns.length;
    const isEmpty = game.columns[move.to.index].faceUp.length === 0;

    return isEmpty ? game.columns.length + distance : distance;
  };

  return game.legalMoves
    .filter(
      move =>
        keyOf(move.from) === keyOf(from) && move.amount === amount && !isPointless(game, move),
    )
    .sort((one, other) => order(one) - order(other))[0];
}

/** A king that already heads a column with no cards below gains nothing in an empty one. */
function isPointless(game: Game, { from, to, amount }: Move): boolean {
  if (from.type !== 'column' || to.type !== 'column') {
    return false;
  }

  const source = game.columns[from.index];

  return source.faceDownCount === 0 && source.faceUp.length === amount;
}

function keyOf(place: MoveSource | MoveTarget): string {
  return [place.type, 'index' in place ? place.index : '', 'suit' in place ? place.suit : ''].join(
    ':',
  );
}
