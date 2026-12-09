import { CardBack, CardImage } from '../../playing-cards/card-image';
import type { Card } from '../../playing-cards/types';

interface TurningCardProps {
  card: Card;
  /** Whether it has just been turned over: it shows its back first, and turns to its face. */
  isTurning?: boolean;
  /** Before turning, for cards turned over together. */
  delay?: number;
}

/** A face up card, which turns over in 3D when it has just been uncovered or drawn. */
export function TurningCard({ card, isTurning = false, delay = 0 }: TurningCardProps) {
  if (!isTurning) {
    return <CardImage card={card} />;
  }

  return (
    <div className="turn-over relative" style={{ animationDelay: `${delay}ms` }}>
      <CardImage card={card} />
      <div aria-hidden className="turn-over-back absolute inset-0">
        <CardBack />
      </div>
    </div>
  );
}
