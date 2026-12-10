import type { Place } from './solitaire-klondike.domain-events';

const TIME_BONUS_FACTOR = 70_000;
const MAX_TIME_BONUS = 1_000;

export const CARD_TURNED_OVER_POINTS = 5;

export const UNDO_PENALTY = 15;

export function movePoints(from: Place, to: Place): number {
  if (to.type === 'foundation') {
    return 10;
  }
  if (from.type === 'waste') {
    return 5;
  }

  return from.type === 'foundation' ? -15 : 0;
}

/** Rewards winning fast. Taking long is never penalized, so games need no pause. */
export function timeBonus(startedAt: Date, wonAt: Date): number {
  const seconds = Math.floor((wonAt.getTime() - startedAt.getTime()) / 1000);

  return seconds > 0
    ? Math.min(MAX_TIME_BONUS, Math.floor(TIME_BONUS_FACTOR / seconds))
    : MAX_TIME_BONUS;
}
