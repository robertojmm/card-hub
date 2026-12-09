import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';

import { CardImage } from '../../playing-cards/card-image';
import type { Card } from '../../playing-cards/types';
import type { MoveSource } from '../types';

/** What is being dragged: a card, along with those on top of it. */
export interface DragData {
  from: MoveSource;
  cards: Card[];
}

interface DraggableCardProps extends DragData {
  isDisabled: boolean;
  onDoubleClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

export function DraggableCard({
  from,
  cards,
  isDisabled,
  onDoubleClick,
  className = '',
  style,
}: DraggableCardProps) {
  const [card] = cards;
  const data: DragData = { from, cards };
  // `active` comes from dnd-kit's inner context, which changes when a drag starts, ends or
  // goes over something else; `useDndContext()` changes on every move of the pointer, which
  // would render every card on the board again, many times a second.
  const { attributes, listeners, setNodeRef, active } = useDraggable({
    id: card.id,
    data,
    disabled: isDisabled,
    attributes: { roleDescription: 'carta' },
  });
  const dragged = active?.data.current as DragData | undefined;
  const isDragged = dragged?.cards.some(({ id }) => id === card.id);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: dnd-kit gives it the role of a button
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onDoubleClick={onDoubleClick}
      className={`w-(--card-width) cursor-grab touch-none select-none ${isDragged ? 'opacity-0' : ''} ${className}`}
      style={style}
    >
      <CardImage card={card} />
    </div>
  );
}
