import {
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useState } from 'react';

import { CardImage } from '../../playing-cards/card-image';
import type { Card } from '../../playing-cards/types';
import type { Game, Move, MoveSource, MoveTarget } from '../types';
import { Column } from './column';
import type { DragData } from './draggable-card';
import { Foundation } from './foundation';
import { FACE_UP_GAP, overlap } from './overlap';
import { Stock } from './stock';
import { Waste } from './waste';

interface BoardProps {
  game: Game;
  isBusy: boolean;
  draw: () => void;
  recycle: () => void;
  move: (move: Move) => void;
}

export function Board({ game, isBusy, draw, recycle, move }: BoardProps) {
  const [draggedCards, setDraggedCards] = useState<Card[]>([]);
  // So that clicks are not mistaken for drags.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragStart = ({ active }: DragStartEvent) => {
    setDraggedCards((active.data.current as DragData).cards);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setDraggedCards([]);

    if (!over) {
      return;
    }

    const { from, cards } = active.data.current as DragData;
    const { to } = over.data.current as { to: MoveTarget };

    if (isWorthTrying(from, to, cards.length)) {
      move({ from, to, amount: cards.length });
    }
  };

  const sendToFoundation = (from: MoveSource) =>
    move({ from, to: { type: 'foundation' }, amount: 1 });

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedCards([])}
    >
      <main className="mx-auto grid grow grid-cols-[repeat(7,var(--card-width))] grid-rows-[auto_1fr] gap-x-(--gap) gap-y-6 pb-6">
        <Stock game={game} draw={draw} recycle={recycle} />
        <div className="col-span-2">
          <Waste
            game={game}
            isBusy={isBusy}
            sendToFoundation={() => sendToFoundation({ type: 'waste' })}
          />
        </div>
        {game.foundations.map(foundation => (
          <Foundation key={foundation.suit} foundation={foundation} isBusy={isBusy} />
        ))}

        {game.columns.map((column, index) => (
          <Column
            key={index}
            column={column}
            index={index}
            isBusy={isBusy}
            sendToFoundation={() => sendToFoundation({ type: 'column', index })}
          />
        ))}
      </main>

      <DragOverlay dropAnimation={null} className="cursor-grabbing">
        {draggedCards.length > 0 &&
          draggedCards.map((card, position) => (
            <div key={card.id} style={position > 0 ? overlap(FACE_UP_GAP) : undefined}>
              <CardImage card={card} />
            </div>
          ))}
      </DragOverlay>
    </DndContext>
  );
}

const detectCollision: CollisionDetection = args => {
  const collisions = pointerWithin(args);

  return collisions.length > 0 ? collisions : rectIntersection(args);
};

/** Spares the API moves that make no sense. The rules are up to it. */
function isWorthTrying(from: MoveSource, to: MoveTarget, amount: number): boolean {
  if (to.type === 'foundation') {
    return from.type !== 'foundation' && amount === 1;
  }

  return from.type !== 'column' || from.index !== to.index;
}
