/** Pixels per second, every second: what pulls leaping cards down. */
export const GRAVITY = 1800;
/** How many points of a leap are worked out: the browser draws straight lines between them. */
const STEPS = 24;

interface Leap {
  /** Sideways and up, in pixels per second: up is negative. */
  speed: { x: number; y: number };
  /** Turns, in degrees per second. */
  spin: number;
  /** How far below its start the card is out of sight. */
  fall: number;
}

/**
 * The keyframes of a card thrown up that falls out of sight, and how long it takes. The card
 * starts where it lies: the keyframes only move it from there.
 */
export function leap({ speed, spin, fall }: Leap): { keyframes: Keyframe[]; duration: number } {
  // When y = speed.y·t + GRAVITY·t²/2 reaches `fall`.
  const seconds = (-speed.y + Math.sqrt(speed.y * speed.y + 2 * GRAVITY * fall)) / GRAVITY;
  const keyframes = Array.from({ length: STEPS + 1 }, (_, step) => {
    const t = (seconds * step) / STEPS;
    const x = speed.x * t;
    const y = speed.y * t + (GRAVITY * t * t) / 2;

    return {
      transform: `translate(${round(x)}px, ${round(y)}px) rotate(${round(spin * t)}deg)`,
      offset: step / STEPS,
    };
  });

  return { keyframes, duration: Math.round(seconds * 1000) };
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
