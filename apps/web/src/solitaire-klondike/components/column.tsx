import type { CSSProperties } from 'react';

import { CardBack } from '../../playing-cards/card-image';
import type { Game } from '../types';
import { DraggableCard } from './draggable-card';
import { DropArea } from './drop-area';
import { FACE_DOWN_GAP, FACE_UP_GAP, overlap } from './overlap';
import { Slot } from './slot';

interface ColumnProps {
  column: Game['columns'][number];
  index: number;
  isBusy: boolean;
  sendToFoundation: () => void;
}

export function Column({ column, index, isBusy, sendToFoundation }: ColumnProps) {
  const { faceDownCount, faceUp } = column;

  return (
    <DropArea id={`column-${index}`} to={{ type: 'column', index }}>
      {faceDownCount + faceUp.length === 0 && <Slot />}
      {Array.from({ length: faceDownCount }, (_, position) => (
        <div key={position} style={position > 0 ? overlap(FACE_DOWN_GAP) : undefined}>
          <CardBack />
        </div>
      ))}
      {faceUp.map((card, position) => (
        <DraggableCard
          key={card.id}
          from={{ type: 'column', index }}
          cards={faceUp.slice(position)}
          isDisabled={isBusy}
          onDoubleClick={position === faceUp.length - 1 ? sendToFoundation : undefined}
          className="relative"
          style={getStyle(position, faceDownCount)}
        />
      ))}
    </DropArea>
  );
}

function getStyle(position: number, faceDownCount: number): CSSProperties | undefined {
  if (position > 0) {
    return overlap(FACE_UP_GAP);
  }

  return faceDownCount > 0 ? overlap(FACE_DOWN_GAP) : undefined;
}
