import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import type { Card } from '../../playing-cards/types';
import type { MoveSource } from '../types';
import { type TurnedFrom, TurningCard } from './turning-card';

/** What is being dragged: a card, along with those on top of it. */
export interface DragData {
  from: MoveSource;
  cards: Card[];
}

interface DraggableCardProps extends DragData {
  isDisabled: boolean;
  /** Whether it has just been turned over. */
  isTurning?: boolean;
  turnedFrom?: TurnedFrom;
  turningDelay?: number;
  /** With a click, or with Enter: the cards go wherever they can. */
  onPlay?: (data: DragData) => void;
  className?: string;
  style?: CSSProperties;
}

export function DraggableCard({
  from,
  cards,
  isDisabled,
  isTurning,
  turnedFrom,
  turningDelay,
  onPlay,
  className = '',
  style,
}: DraggableCardProps) {
  const { t } = useTranslation();
  const [card] = cards;
  const data: DragData = { from, cards };
  // `active` comes from dnd-kit's inner context, which changes when a drag starts, ends or
  // goes over something else; `useDndContext()` changes on every move of the pointer, which
  // would render every card on the board again, many times a second.
  const { attributes, listeners, setNodeRef, active } = useDraggable({
    id: card.id,
    data,
    disabled: isDisabled,
    attributes: { roleDescription: t('solitaireKlondike.card') },
  });
  const dragged = active?.data.current as DragData | undefined;
  const isDragged = dragged?.cards.some(({ id }) => id === card.id);
  const play = () => {
    if (onPlay && !isDisabled) {
      onPlay(data);
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: dnd-kit gives it the role of a button
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      data-card-id={card.id}
      onClick={event => {
        // The second click of a double click would play whatever card took this one's place.
        if (event.detail <= 1) {
          play();
        }
      }}
      onKeyDown={event => {
        if (event.key === 'Enter') {
          play();
        }
      }}
      className={`w-(--card-width) cursor-grab touch-none select-none ${isDragged ? 'opacity-0' : ''} ${isDisabled ? '' : 'card-lift'} ${className}`}
      style={style}
    >
      <TurningCard card={card} isTurning={isTurning} from={turnedFrom} delay={turningDelay} />
    </div>
  );
}
