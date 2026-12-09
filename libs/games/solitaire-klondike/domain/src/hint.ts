import { Card } from '@card-hub/playing-cards';

import { cardsReachableFromStock } from './dead-end-detector';
import { canPlaceOnColumn, canPlaceOnFoundation } from './rules';
import type { LegalMove, SolitaireKlondikePrimitives } from './solitaire-klondike.game';

/** What to do next, for a player who asks. */
export type Hint = { type: 'move'; move: LegalMove } | { type: 'draw' } | { type: 'recycle' };

/**
 * Picks a move worth making, as a good player would look for one:
 * 1. A card to its foundation.
 * 2. A run that uncovers a face down card, from the column that hides the most.
 * 3. The top of the waste into play.
 * 4. Otherwise, a card from the stock, or turning the waste over once the stock runs out, as long
 *    as some card that would come out could be played. If none could, there is no hint.
 *
 * Moves that only shift cards between columns, uncovering nothing, are never given: they would
 * send the player round in circles.
 */
export function chooseHint(
  moves: readonly LegalMove[],
  game: SolitaireKlondikePrimitives,
): Hint | undefined {
  const faceDownBelow = (move: LegalMove) => {
    if (move.from.type !== 'column') {
      return 0;
    }

    const column = game.columns[move.from.index];

    return move.amount === column.faceUp.length ? column.faceDown.length : 0;
  };

  const best =
    moves.find(move => move.to.type === 'foundation') ??
    moves
      .filter(move => move.to.type === 'column' && faceDownBelow(move) > 0)
      .sort((one, other) => faceDownBelow(other) - faceDownBelow(one))[0] ??
    moves.find(move => move.from.type === 'waste');

  if (best) {
    return { type: 'move', move: best };
  }
  if (!canPlayFromStock(game)) {
    return undefined;
  }

  return game.stock.length > 0 ? { type: 'draw' } : { type: 'recycle' };
}

function canPlayFromStock(game: SolitaireKlondikePrimitives): boolean {
  const tops = game.columns.map(column => column.faceUp.at(-1));

  return cardsReachableFromStock(game).some(
    card =>
      canPlaceOnFoundation(
        game.foundations.find(({ suit }) => suit === card.suit)?.cards.length ?? 0,
        card,
      ) || tops.some(top => canPlaceOnColumn(top && new Card(top), card)),
  );
}
