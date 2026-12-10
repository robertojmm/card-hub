import type { Nullish } from '@card-hub/custom-types';
import { Card, type CardPrimitives, type Suit } from '@card-hub/playing-cards';
import type {
  DrawCount,
  GameStatus,
  Hint,
  LegalMove,
  Place,
  SolitaireKlondike,
} from '@card-hub/solitaire-klondike-domain';

export interface CardView extends CardPrimitives {
  id: string;
}

/** A move the player may make, as the API takes it: cards go to the foundation of their suit. */
export interface MoveView {
  from: Place;
  to: { type: 'column'; index: number } | { type: 'foundation' };
  amount: number;
}

/** What to do next, for a player who asks. */
export type HintView = { type: 'move'; move: MoveView } | { type: 'draw' } | { type: 'recycle' };

/**
 * What the player is allowed to see of a game: face down cards are only counted, and the seed is
 * never shown, since it gives the whole deal away.
 */
export interface GameView {
  id: string;
  status: GameStatus;
  /** In progress, but impossible to win whatever the player does. */
  isDeadEnd: boolean;
  /** Whether the same cards can be dealt again: only at a dead end. */
  canRestart: boolean;
  /** Whether the cards left can be sent up at once: none face down, nor left to draw. */
  canFinish: boolean;
  /** Whether the last move can be taken back: any made since the deal. */
  canUndo: boolean;
  /** How many times the game has been started over. */
  restarts: number;
  /** How many moves have been taken back. */
  undos: number;
  score: number;
  drawCount: DrawCount;
  startedAt: string;
  finishedAt: Nullish<string>;
  stockCount: number;
  waste: CardView[];
  columns: { faceDownCount: number; faceUp: CardView[] }[];
  foundations: { suit: Suit; cards: CardView[] }[];
  /** Every move of cards the rules allow now, so that the board need not know them. */
  legalMoves: MoveView[];
  /** A move worth making. None once the game is over, or when nothing at all can be done. */
  hint: Nullish<HintView>;
}

export function toGameView(game: SolitaireKlondike): GameView {
  const primitives = game.toPrimitives();
  const isDeadEnd = game.isDeadEnd();

  return {
    id: primitives.id,
    status: game.status,
    isDeadEnd,
    // As game.canRestart(), without working out the dead end twice.
    canRestart: isDeadEnd && primitives.seed != null,
    canFinish: game.canFinish(),
    canUndo: game.canUndo(),
    restarts: game.restarts,
    undos: game.undos,
    score: primitives.score,
    drawCount: primitives.drawCount,
    startedAt: primitives.startedAt,
    finishedAt: primitives.finishedAt,
    stockCount: primitives.stock.length,
    waste: primitives.waste.map(toCardView),
    columns: primitives.columns.map(column => ({
      faceDownCount: column.faceDown.length,
      faceUp: column.faceUp.map(toCardView),
    })),
    foundations: primitives.foundations.map(foundation => ({
      suit: foundation.suit,
      cards: foundation.cards.map(toCardView),
    })),
    legalMoves: game.legalMoves().map(toMoveView),
    hint: toHintView(game.hint()),
  };
}

function toCardView(primitives: CardPrimitives): CardView {
  return { id: new Card(primitives).id, rank: primitives.rank, suit: primitives.suit };
}

function toMoveView({ from, to, amount }: LegalMove): MoveView {
  return { from, to: to.type === 'foundation' ? { type: 'foundation' } : to, amount };
}

function toHintView(hint: Nullish<Hint>): Nullish<HintView> {
  return hint?.type === 'move' ? { type: 'move', move: toMoveView(hint.move) } : hint;
}
