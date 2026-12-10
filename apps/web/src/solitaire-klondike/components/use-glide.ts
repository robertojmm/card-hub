import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

import type { Game } from '../types';
import { dealKeyOf } from '../use-game';
import { HELD_SCALE, prefersReducedMotion } from './card-animations';

interface Point {
  x: number;
  y: number;
}

interface Placed {
  element: HTMLElement;
  at: Point;
}

const DURATION = 240;
/** Dropped cards are already close to their place. */
const DROPPED_DURATION = 220;
/** Coming down from where they were held, they settle with a little bounce. */
const DROPPED_EASING = 'cubic-bezier(0.2, 0.8, 0.3, 1.2)';
const EASING = 'cubic-bezier(0.2, 0.8, 0.3, 1)';

/**
 * Cards that change pile glide from where they were to where they go, instead of jumping: it
 * remembers where each card lay, and once the board shows them in their new places, sends them
 * back there and lets them travel. Cards dropped by the player glide from where they were let go.
 * In the waste, cards also glide within it, as its fan gathers and spreads out. Cards just drawn
 * or dealt have animations of their own.
 */
export function useGlide(game: Game, isDealing: boolean, boardRef: RefObject<HTMLElement | null>) {
  const placed = useRef(new Map<string, Placed>());
  const piles = useRef(new Map<string, string>());
  const deal = useRef<string>(undefined);
  const dropped = useRef<{ ids: Set<string>; offset: Point; tilt: number }>(undefined);

  useLayoutEffect(() => {
    const board = boardRef.current;

    if (!board) {
      return;
    }

    const now = measure(board);
    const nowPiles = pilesOf(game);
    const canGlide = deal.current === dealKeyOf(game) && !isDealing && !prefersReducedMotion();

    if (canGlide) {
      for (const [id, { element, at }] of now) {
        const before = placed.current.get(id);
        const pile = nowPiles.get(id);
        const hasChangedPile = piles.current.get(id) !== pile;

        if (!before || (!hasChangedPile && pile !== 'waste')) {
          continue;
        }

        const isDropped = dropped.current?.ids.has(id) ?? false;
        const offset = isDropped ? (dropped.current?.offset ?? origin) : origin;
        const x = before.at.x + offset.x - at.x;
        const y = before.at.y + offset.y - at.y;

        if (isDropped) {
          // From held, lifted and tilted, down onto the table.
          element.animate(
            [
              {
                transform: `translate(${x}px, ${y}px) rotate(${dropped.current?.tilt ?? 0}deg) scale(${HELD_SCALE})`,
                zIndex: 50,
              },
              { transform: 'translate(0, 0) rotate(0deg) scale(1)', zIndex: 50 },
            ],
            { duration: DROPPED_DURATION, easing: DROPPED_EASING },
          );
        } else if (hasChangedPile && (x !== 0 || y !== 0)) {
          // Above the other cards on its way.
          element.animate(
            [
              { transform: `translate(${x}px, ${y}px)`, zIndex: 50 },
              { transform: 'translate(0, 0)', zIndex: 50 },
            ],
            { duration: DURATION, easing: EASING },
          );
        } else if (x !== 0 || y !== 0) {
          // Within the waste, under the cards drawn on top.
          element.animate(
            [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'translate(0, 0)' }],
            { duration: DURATION, easing: EASING },
          );
        }
      }
    }

    placed.current = now;
    piles.current = nowPiles;
    deal.current = dealKeyOf(game);
    dropped.current = undefined;
  }, [game, isDealing, boardRef]);

  // The board changes size with the window: where the cards lie, too.
  useEffect(() => {
    const board = boardRef.current;

    if (!board) {
      return;
    }

    const observer = new ResizeObserver(() => {
      placed.current = measure(board);
    });
    observer.observe(board);

    return () => observer.disconnect();
  }, [boardRef]);

  return {
    /** The cards about to move were dropped this far from their place, tilted so many degrees. */
    dropAt(ids: string[], offset: Point, tilt: number) {
      dropped.current = { ids: new Set(ids), offset, tilt };
    },
  };
}

const origin: Point = { x: 0, y: 0 };

/**
 * Where each card shown lies on the page, leaving transforms out: those of cards on their way
 * somewhere, or lifted by the pointer. Scrolling does not change it.
 */
function measure(board: HTMLElement): Map<string, Placed> {
  const placed = new Map<string, Placed>();

  for (const element of board.querySelectorAll<HTMLElement>('[data-card-id]')) {
    let x = 0;
    let y = 0;
    for (let at: HTMLElement | null = element; at; at = at.offsetParent as HTMLElement | null) {
      x += at.offsetLeft;
      y += at.offsetTop;
    }

    const id = element.dataset.cardId;
    if (id) {
      placed.set(id, { element, at: { x, y } });
    }
  }

  return placed;
}

/** The pile each card shown is in. */
export function pilesOf(game: Game): Map<string, string> {
  const piles = new Map<string, string>();

  game.columns.forEach((column, index) => {
    for (const card of column.faceUp) {
      piles.set(card.id, `column-${index}`);
    }
  });
  for (const card of game.waste) {
    piles.set(card.id, 'waste');
  }
  for (const { suit, cards } of game.foundations) {
    for (const card of cards) {
      piles.set(card.id, `foundation-${suit}`);
    }
  }

  return piles;
}
