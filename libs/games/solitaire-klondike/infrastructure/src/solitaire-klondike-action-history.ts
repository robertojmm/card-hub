import type { GameActionHistory } from '@card-hub/game-action-history';
import {
  GameAbandonedDomainEvent,
  GameRestartedDomainEvent,
  GameStartedDomainEvent,
  GameWonDomainEvent,
  MoveUndoneDomainEvent,
  type SolitaireKlondike,
} from '@card-hub/solitaire-klondike-domain';

/**
 * Writes down in the history what has just been done in the game, as its events tell. Called on
 * saving it, before its events are pulled to be published.
 *
 * - A game over needs no history.
 * - A move undone is no longer in it.
 * - A deal, whether new or the same again, starts it afresh: nothing before can be undone.
 * - Any other action goes after the others, along with how it left the game.
 */
export async function recordActionHistory(
  game: SolitaireKlondike,
  history: GameActionHistory,
): Promise<void> {
  const events = game.getEvents();
  const sessionId = game.id.toPrimitives();
  const any = (...types: (abstract new (...args: never[]) => unknown)[]) =>
    events.some(event => types.some(type => event instanceof type));

  if (events.length === 0) {
    return;
  }
  if (any(GameWonDomainEvent, GameAbandonedDomainEvent)) {
    return history.clear(sessionId);
  }
  if (any(MoveUndoneDomainEvent)) {
    return history.removeLast(sessionId);
  }
  if (any(GameStartedDomainEvent, GameRestartedDomainEvent)) {
    await history.clear(sessionId);
  }

  await history.append(sessionId, {
    events: events.map(({ type, payload }) => ({ type, payload })),
    stateAfter: game.toPrimitives(),
  });
}
