import type { Nullish } from '@card-games/custom-types';
import { Card, type CardPrimitives, type Suit } from '@card-games/playing-cards';
import type {
  DrawCount,
  GameStatus,
  SolitaireKlondike,
} from '@card-games/solitaire-klondike-domain';

export interface CardView extends CardPrimitives {
  id: string;
}

/** What the player is allowed to see of a game: face down cards are only counted. */
export interface GameView {
  id: string;
  status: GameStatus;
  score: number;
  drawCount: DrawCount;
  startedAt: string;
  finishedAt: Nullish<string>;
  stockCount: number;
  waste: CardView[];
  columns: { faceDownCount: number; faceUp: CardView[] }[];
  foundations: { suit: Suit; cards: CardView[] }[];
}

export function toGameView(game: SolitaireKlondike): GameView {
  const primitives = game.toPrimitives();

  return {
    id: primitives.id,
    status: game.status,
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
  };
}

function toCardView(primitives: CardPrimitives): CardView {
  return { id: new Card(primitives).id, rank: primitives.rank, suit: primitives.suit };
}
