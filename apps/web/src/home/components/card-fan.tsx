import { Children, type CSSProperties, type ReactNode } from 'react';

/** Decorative: opens when hovering it, or the closest `group`. */
export function CardFan({ children, className = '' }: { children: ReactNode; className?: string }) {
  const cards = Children.toArray(children);
  const middle = (cards.length - 1) / 2;

  return (
    <div aria-hidden="true" className={`card-fan ${className}`}>
      {cards.map((card, index) => (
        <div
          key={index}
          className="card-fan-card"
          style={{ '--offset': index - middle, '--index': index } as CSSProperties}
        >
          {card}
        </div>
      ))}
    </div>
  );
}
