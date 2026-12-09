import { useLayoutEffect, useRef } from 'react';

import { CardBack, CardImage } from '../../playing-cards/card-image';
import type { Card } from '../../playing-cards/types';

/** Where a card turned over comes from: drawn from the stock, or uncovered where it lies. */
export type TurnedFrom = 'stock' | 'place';

interface TurningCardProps {
  card: Card;
  /** Whether it has just been turned over: it shows its back first, and turns to its face. */
  isTurning?: boolean;
  from?: TurnedFrom;
  /** Before turning, for cards turned over together. */
  delay?: number;
}

const PERSPECTIVE = 'perspective(60rem)';

/**
 * A face up card, which turns over in 3D when it has just been uncovered or drawn. Drawn cards
 * come from the stock as they turn; uncovered ones rise from the table and settle back.
 */
export function TurningCard({
  card,
  isTurning = false,
  from = 'place',
  delay = 0,
}: TurningCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Before the first paint, so that the card never shows in its place before turning.
  useLayoutEffect(() => {
    const element = ref.current;

    if (!isTurning || !element || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const animation = element.animate(from === 'stock' ? fromStock(element) : inPlace(), {
      duration: from === 'stock' ? 460 : 480,
      delay,
      easing: from === 'stock' ? 'cubic-bezier(0.4, 0, 0.2, 1)' : 'ease-in-out',
      fill: 'backwards',
    });

    return () => animation.cancel();
  }, [isTurning, from, delay]);

  if (!isTurning) {
    return <CardImage card={card} />;
  }

  return (
    <div ref={ref} className="turn-over relative">
      <CardImage card={card} />
      <div aria-hidden className="turn-over-back absolute inset-0">
        <CardBack />
      </div>
    </div>
  );
}

/** From on top of the stock, turning and rising halfway, to its place. */
function fromStock(element: HTMLElement): Keyframe[] {
  const stock = document.querySelector('[data-stock]')?.getBoundingClientRect();
  const place = element.getBoundingClientRect();
  const x = stock ? stock.left - place.left : 0;
  const y = stock ? stock.top - place.top : 0;

  return [
    { transform: `${PERSPECTIVE} translate(${x}px, ${y}px) rotateY(-180deg)` },
    {
      transform: `${PERSPECTIVE} translate(${x / 2}px, ${y / 2 - 12}px) rotateY(-90deg) scale(1.12)`,
      offset: 0.5,
    },
    { transform: `${PERSPECTIVE} translate(0, 0) rotateY(0) scale(1)` },
  ];
}

/** Rising from the table as it turns, and settling back. */
function inPlace(): Keyframe[] {
  return [
    { transform: `${PERSPECTIVE} translateY(0) rotateY(-180deg) scale(1)` },
    { transform: `${PERSPECTIVE} translateY(-14px) rotateY(-90deg) scale(1.14)`, offset: 0.5 },
    { transform: `${PERSPECTIVE} translateY(0) rotateY(0) scale(1)` },
  ];
}
