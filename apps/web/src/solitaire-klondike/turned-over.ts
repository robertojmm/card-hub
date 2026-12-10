import type { Game } from './types';

/**
 * The cards turned over since the previous state of the game: those that show now but did not
 * before, because they were face down or in the stock. None when the cards have just been dealt,
 * in a new game or a restarted one, nor when a move was undone: they go back to where they were.
 */
export function turnedOver(previous: Game | null | undefined, game: Game): Set<string> {
  if (
    !previous ||
    previous.id !== game.id ||
    previous.restarts !== game.restarts ||
    previous.undos !== game.undos
  ) {
    return new Set();
  }

  const shown = new Set(shownCards(previous));

  return new Set(shownCards(game).filter(id => !shown.has(id)));
}

function shownCards(game: Game): string[] {
  return [
    ...game.waste,
    ...game.columns.flatMap(column => column.faceUp),
    ...game.foundations.flatMap(foundation => foundation.cards),
  ].map(card => card.id);
}
