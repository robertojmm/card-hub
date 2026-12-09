import { CardImage } from '../../playing-cards/card-image';
import type { Game } from '../types';
import { type DragData, DraggableCard } from './draggable-card';
import { Slot } from './slot';

interface WasteProps {
  game: Game;
  isBusy: boolean;
  play: (data: DragData) => void;
}

export function Waste({ game, isBusy, play }: WasteProps) {
  const isFanned = game.drawCount === 3;
  // When it is not fanned, the second card only shows while dragging the first.
  const visible = game.waste.slice(isFanned ? -3 : -2);

  return (
    <div className="relative">
      <Slot />
      {visible.map((card, index) => {
        const style = { left: `calc(var(--card-width) * ${isFanned ? index * 0.28 : 0})` };

        return index === visible.length - 1 ? (
          <DraggableCard
            key={card.id}
            from={{ type: 'waste' }}
            cards={[card]}
            isDisabled={isBusy}
            onPlay={play}
            className="absolute top-0"
            style={style}
          />
        ) : (
          <div key={card.id} className="absolute top-0" style={style}>
            <CardImage card={card} />
          </div>
        );
      })}
    </div>
  );
}
