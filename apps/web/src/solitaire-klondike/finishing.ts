import type { Rank } from '../playing-cards/types';
import { applyMove } from './apply-move';
import type { Game, Move } from './types';

const RANKS: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

/**
 * The moves the API makes to finish a game, in the same order: always the lowest card that fits
 * its foundation, and of those, the leftmost. Keep in step with the domain's `finish`.
 */
export function finishingMoves(game: Game): Move[] {
  const moves: Move[] = [];
  let current = game;

  for (;;) {
    let best: { index: number; height: number } | undefined;

    current.columns.forEach(({ faceUp }, index) => {
      const top = faceUp.at(-1);
      const height = current.foundations.find(({ suit }) => suit === top?.suit)?.cards.length;

      if (top && height !== undefined && RANKS.indexOf(top.rank) === height) {
        if (!best || height < best.height) {
          best = { index, height };
        }
      }
    });

    if (!best) {
      return moves;
    }

    const move: Move = {
      from: { type: 'column', index: best.index },
      to: { type: 'foundation' },
      amount: 1,
    };
    moves.push(move);
    current = applyMove(current, move);
  }
}
