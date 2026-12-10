import type { Game } from '../types';
import { type DragData, DraggableCard } from './draggable-card';
import { Slot } from './slot';
import { TurningCard } from './turning-card';

/** Between the cards drawn together, so that they turn over one after another. */
const TURNING_STAGGER = 90;
/** How many cards fan out, drawing three at a time. */
const FAN_SIZE = 3;

interface WasteProps {
  game: Game;
  isBusy: boolean;
  /** Ids of the cards that have just been turned over. */
  turnedOver: Set<string>;
  play: (data: DragData) => void;
}

export function Waste({ game, isBusy, turnedOver, play }: WasteProps) {
  const isFanned = game.drawCount === 3;
  // When it is not fanned, the second card only shows while dragging the first. When it is, the
  // fan before lies underneath: drawing again gathers it there, and playing spreads it out again.
  const visible = game.waste.slice(isFanned ? -2 * FAN_SIZE : -2);
  const fanStart = Math.max(0, visible.length - FAN_SIZE);
  const turning = visible.filter(card => turnedOver.has(card.id));
  const turningDelay = (id: string) =>
    Math.max(
      0,
      turning.findIndex(card => card.id === id),
    ) * TURNING_STAGGER;

  return (
    <div data-waste className="relative">
      <Slot />
      {visible.map((card, index) => {
        const place = isFanned ? Math.max(0, index - fanStart) : 0;
        const style = { left: `calc(var(--card-width) * ${place * 0.28})` };

        return index === visible.length - 1 ? (
          <DraggableCard
            key={card.id}
            from={{ type: 'waste' }}
            cards={[card]}
            isDisabled={isBusy}
            isTurning={turnedOver.has(card.id)}
            turnedFrom="stock"
            turningDelay={turningDelay(card.id)}
            onPlay={play}
            className="absolute top-0"
            style={style}
          />
        ) : (
          <div key={card.id} data-card-id={card.id} className="absolute top-0" style={style}>
            <TurningCard
              card={card}
              isTurning={turnedOver.has(card.id)}
              from="stock"
              delay={turningDelay(card.id)}
            />
          </div>
        );
      })}
    </div>
  );
}
