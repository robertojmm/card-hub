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

export function Foundation({ foundation: { suit, cards }, isBusy }: FoundationProps) {
  const top = cards.at(-1);
  const next = cards.at(-2);

  return (
    <DropArea id={`foundation-${suit}`} to={{ type: 'foundation' }} className="relative">
      <Slot>{SYMBOLS[suit]}</Slot>
      {next && (
        <div className="absolute top-0 left-0">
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
