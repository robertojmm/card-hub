import { type ReactNode, type RefObject, useEffect, useRef } from 'react';

import { prefersReducedMotion } from './card-animations';

/** Degrees, at most, either way. */
const MAX_TILT = 14;
/** Degrees for each pixel the pointer moves sideways. */
const TILT_PER_PIXEL = 0.45;
/** How much of the swing is left after each frame, once the pointer stops. */
const DAMPING = 0.86;
/** How fast the cards follow the swing: the rest of the way, each frame. */
const FOLLOW = 0.25;

interface HeldCardsProps {
  children: ReactNode;
  /** Where to leave the tilt of the cards, for them to come down from it when let go. */
  tiltRef: RefObject<number>;
}

/**
 * The cards being dragged: lifted off the table, with a deeper shadow, and tilting with the
 * pointer as if they had weight, swinging the more the faster they go sideways.
 * The tilt changes in a custom property of their own, without rendering them again.
 */
export function HeldCards({ children, tiltRef }: HeldCardsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    tiltRef.current = 0;

    if (!element || prefersReducedMotion()) {
      return;
    }

    let swing = 0;
    let tilt = 0;
    let lastX: number | undefined;
    let frame = 0;

    const move = (event: PointerEvent) => {
      if (lastX !== undefined) {
        swing = clamp(swing + (event.clientX - lastX) * TILT_PER_PIXEL);
      }
      lastX = event.clientX;
    };
    const step = () => {
      swing *= DAMPING;
      tilt += (swing - tilt) * FOLLOW;
      element.style.setProperty('--tilt', `${tilt.toFixed(2)}deg`);
      tiltRef.current = tilt;
      frame = requestAnimationFrame(step);
    };

    window.addEventListener('pointermove', move);
    frame = requestAnimationFrame(step);

    return () => {
      window.removeEventListener('pointermove', move);
      cancelAnimationFrame(frame);
    };
  }, [tiltRef]);

  return (
    <div ref={ref} className="card-held">
      {children}
    </div>
  );
}

function clamp(degrees: number): number {
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, degrees));
}
