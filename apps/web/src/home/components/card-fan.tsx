import {
  Children,
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { CardBack } from '../../playing-cards/card-image';
import { cardEntrance, type FanEntrance, SHOWS_BACKS } from './fan-entrances';

interface CardFanProps {
  children: ReactNode;
  className?: string;
  /** One of them, picked at random, brings the cards in; without any, they rise one by one. */
  entrances?: FanEntrance[];
}

/** When each fan coming in will be still. */
const stillAt = new Map<symbol, number>();

/** Decorative: opens when hovering it, or the closest `group`. */
export function CardFan({ children, className = '', entrances = [] }: CardFanProps) {
  const cards = Children.toArray(children);
  const middle = (cards.length - 1) / 2;
  const ref = useRef<HTMLDivElement>(null);
  const [entrance] = useState(() =>
    entrances.length > 0 ? entrances[Math.floor(Math.random() * entrances.length)] : undefined,
  );
  const showsBacks = entrance !== undefined && SHOWS_BACKS.has(entrance);

  // Before the first paint, so that the cards never show in their places before coming in.
  useLayoutEffect(() => {
    const fan = ref.current;

    if (!entrance || !fan || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const elements = [...fan.children] as HTMLElement[];
    const spread = Number.parseFloat(getComputedStyle(fan).getPropertyValue('--spread'));
    // After any fan still coming in, so that each one gets the eye in turn.
    const now = performance.now();
    const wait = Math.max(0, ...[...stillAt.values()].map(at => at - now));
    const self = Symbol();
    const animations = elements.map((element, index) => {
      const { keyframes, timing } = cardEntrance(entrance, index, elements.length, spread);
      const delay = wait + Number(timing.delay ?? 0);
      stillAt.set(
        self,
        Math.max(stillAt.get(self) ?? 0, now + delay + Number(timing.duration ?? 0)),
      );

      return element.animate(keyframes, { ...timing, delay, fill: 'backwards' });
    });

    return () => {
      stillAt.delete(self);
      for (const animation of animations) {
        animation.cancel();
      }
    };
  }, [entrance]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`card-fan ${entrance ? 'card-fan-entering' : ''} ${className}`}
    >
      {cards.map((card, index) => (
        <div
          key={index}
          className={`card-fan-card ${showsBacks ? 'card-fan-turning' : ''}`}
          style={{ '--offset': index - middle, '--index': index } as CSSProperties}
        >
          {card}
          {showsBacks && (
            <div className="card-fan-back">
              <CardBack />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
