import { useEffect, useRef, useState } from 'react';

import { CardImage } from '../../playing-cards/card-image';
import type { Suit } from '../../playing-cards/types';
import type { Game } from '../types';
import { DraggableCard } from './draggable-card';
import { DropArea } from './drop-area';
import { Slot } from './slot';

// The last character keeps browsers from drawing them as emojis.
const SYMBOLS: Record<Suit, string> = {
  spades: '♠︎',
  hearts: '♥︎',
  diamonds: '♦︎',
  clubs: '♣︎',
};

interface FoundationProps {
  foundation: Game['foundations'][number];
  isBusy: boolean;
}

const COMPLETE = 13;

export function Foundation({ foundation: { suit, cards }, isBusy }: FoundationProps) {
  const top = cards.at(-1);
  const next = cards.at(-2);
  const glow = useGlow(cards.length);

  return (
    <DropArea id={`foundation-${suit}`} to={{ type: 'foundation' }} className="relative">
      <Slot>{SYMBOLS[suit]}</Slot>
      {glow && (
        <div
          key={glow.id}
          aria-hidden
          className={`foundation-glow pointer-events-none absolute inset-0 rounded-[5%/3.6%] ${glow.isComplete ? 'foundation-glow-complete' : ''}`}
          onAnimationEnd={glow.end}
        />
      )}
      {next && (
        <div data-card-id={next.id} className="absolute top-0 left-0">
          <CardImage card={next} />
        </div>
      )}
      {top && (
        <DraggableCard
          key={top.id}
          from={{ type: 'foundation', suit }}
          cards={[top]}
          isDisabled={isBusy}
          className="absolute top-0 left-0"
        />
      )}
    </DropArea>
  );
}

/** A glow each time the foundation takes a card. Not when the game loads, nor when it is dealt again. */
function useGlow(count: number) {
  const [glow, setGlow] = useState<{ id: number; isComplete: boolean }>();
  const previous = useRef(count);

  useEffect(() => {
    if (count > previous.current) {
      setGlow({ id: count, isComplete: count === COMPLETE });
    }
    previous.current = count;
  }, [count]);

  return glow && { ...glow, end: () => setGlow(undefined) };
}
