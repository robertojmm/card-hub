import type { CSSProperties } from 'react';

/** How much of a covered card can be seen. */
export const FACE_DOWN_GAP = 0.1;
export const FACE_UP_GAP = 0.26;

/** Places a card over the previous one. */
export function overlap(gap: number): CSSProperties {
  return { marginTop: `calc(var(--card-height) * ${gap - 1})` };
}
