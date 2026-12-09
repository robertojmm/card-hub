import { Card, type CardPrimitives, Rank, Suit } from '@card-hub/playing-cards';

import { canPlaceOnColumn, canPlaceOnFoundation } from './rules';
import type { SolitaireKlondikePrimitives } from './solitaire-klondike.game';

/** Beyond it, the game is given the benefit of the doubt. */
const MAX_POSITIONS = 5_000;

// The 52 cards are created once and then shared, so that the search compares and writes them down
// by reference, instead of creating and validating new ones.
const CARDS_BY_SUIT = new Map(
  Object.values(Suit).map(suit => [
    suit,
    Object.values(Rank).map(rank => new Card({ suit, rank })),
  ]),
);
const CARDS_BY_ID = new Map([...CARDS_BY_SUIT.values()].flat().map(card => [card.id, card]));
/** One character per card, for the keys of the positions already seen. */
const CODES = new Map(
  [...CARDS_BY_ID.values()].map((card, index) => [card, String.fromCharCode(65 + index)]),
);

function shared(primitives: CardPrimitives): Card {
  const card = new Card(primitives);

  return CARDS_BY_ID.get(card.id) ?? card;
}

interface PositionColumn {
  hasFaceDown: boolean;
  faceUp: Card[];
}

interface Position {
  columns: PositionColumn[];
  foundations: Map<Suit, number>;
}

/** The cards that drawing, again and again, brings to the top of the waste. */
export function cardsReachableFromStock(game: SolitaireKlondikePrimitives): Card[] {
  let stock = game.stock.map(shared);
  let waste = game.waste.map(shared);
  const reachable = new Map<string, Card>();
  // Enough to go through the stock twice: the first time starts where the player left it.
  const steps = 2 * (stock.length + waste.length) + 2;

  for (let step = 0; step < steps; step++) {
    const top = waste.at(-1);

    if (top) {
      reachable.set(top.id, top);
    }

    if (stock.length > 0) {
      waste = [...waste, ...stock.splice(-game.drawCount).reverse()];
    } else {
      stock = waste.reverse();
      waste = [];
    }
  }

  return [...reachable.values()];
}

/**
 * Tells whether a game can no longer be won, whatever the player does.
 *
 * Winning takes turning over every face down card and taking every card out of the stock and
 * waste, and neither can be undone. So the game is lost when no sequence of the other moves (between
 * columns, to and from the foundations, drawing) leads to one of them.
 */
export class DeadEndDetector {
  /** The cards that drawing, again and again, brings to the top of the waste. */
  private readonly reachableFromStock: Card[];
  private readonly start: Position;

  constructor(game: SolitaireKlondikePrimitives) {
    this.reachableFromStock = cardsReachableFromStock(game);
    this.start = {
      columns: game.columns.map(column => ({
        hasFaceDown: column.faceDown.length > 0,
        faceUp: column.faceUp.map(shared),
      })),
      foundations: new Map(game.foundations.map(({ suit, cards }) => [suit, cards.length])),
    };
  }

  isDeadEnd(): boolean {
    const isAllInSight =
      this.reachableFromStock.length === 0 &&
      this.start.columns.every(column => !column.hasFaceDown);

    if (isAllInSight) {
      return false;
    }

    const seen = new Set([this.keyOf(this.start)]);
    const pending = [this.start];

    for (let position = pending.pop(); position; position = pending.pop()) {
      if (this.canTurnOverOrTakeFromStock(position)) {
        return false;
      }

      for (const next of this.rearrangements(position)) {
        const key = this.keyOf(next);

        if (!seen.has(key)) {
          seen.add(key);
          pending.push(next);
        }
      }

      if (seen.size > MAX_POSITIONS) {
        return false;
      }
    }

    return true;
  }

  private canTurnOverOrTakeFromStock(position: Position): boolean {
    const freesFaceDown = position.columns.some(
      (column, index) =>
        column.hasFaceDown &&
        ((column.faceUp.length === 1 && this.fitsFoundation(column.faceUp[0], position)) ||
          position.columns.some(
            (other, otherIndex) => otherIndex !== index && this.fitsColumn(column.faceUp[0], other),
          )),
    );
    const takesFromStock = this.reachableFromStock.some(
      card =>
        this.fitsFoundation(card, position) ||
        position.columns.some(column => this.fitsColumn(card, column)),
    );

    return freesFaceDown || takesFromStock;
  }

  /** The moves that neither turn over a card nor touch the stock. */
  private *rearrangements(position: Position): Generator<Position> {
    for (const [index, column] of position.columns.entries()) {
      const top = column.faceUp.at(-1);
      const turnsOver = column.hasFaceDown && column.faceUp.length === 1;

      if (top && this.fitsFoundation(top, position) && !turnsOver) {
        yield this.withFoundation(
          this.withColumns(position, { [index]: column.faceUp.slice(0, -1) }),
          top,
          +1,
        );
      }

      // From the bottom card only when nothing lies under it: otherwise it would turn a card over.
      for (let start = column.hasFaceDown ? 1 : 0; start < column.faceUp.length; start++) {
        const moved = column.faceUp.slice(start);
        const isWholeColumn = start === 0;

        for (const [otherIndex, other] of position.columns.entries()) {
          const isPointless = isWholeColumn && other.faceUp.length === 0;

          if (otherIndex !== index && !isPointless && this.fitsColumn(moved[0], other)) {
            yield this.withColumns(position, {
              [index]: column.faceUp.slice(0, start),
              [otherIndex]: [...other.faceUp, ...moved],
            });
          }
        }
      }
    }

    for (const [suit, count] of position.foundations) {
      const card = CARDS_BY_SUIT.get(suit)?.[count - 1];

      if (!card) {
        continue;
      }

      for (const [index, column] of position.columns.entries()) {
        if (this.fitsColumn(card, column)) {
          yield this.withFoundation(
            this.withColumns(position, { [index]: [...column.faceUp, card] }),
            card,
            -1,
          );
        }
      }
    }
  }

  private fitsFoundation(card: Card, position: Position): boolean {
    return canPlaceOnFoundation(position.foundations.get(card.suit) ?? 0, card);
  }

  /** A column whose last face up card was taken is not empty: a card is about to be turned over. */
  private fitsColumn(card: Card, column: PositionColumn): boolean {
    const isAboutToTurnOver = column.faceUp.length === 0 && column.hasFaceDown;

    return !isAboutToTurnOver && canPlaceOnColumn(column.faceUp.at(-1), card);
  }

  private withColumns(position: Position, faceUpByIndex: Record<number, Card[]>): Position {
    return {
      columns: position.columns.map((column, index) => ({
        hasFaceDown: column.hasFaceDown,
        faceUp: faceUpByIndex[index] ?? column.faceUp,
      })),
      foundations: position.foundations,
    };
  }

  private withFoundation(position: Position, card: Card, change: 1 | -1): Position {
    const foundations = new Map(position.foundations);

    foundations.set(card.suit, (foundations.get(card.suit) ?? 0) + change);

    return { columns: position.columns, foundations };
  }

  private keyOf(position: Position): string {
    const columns = position.columns.map(
      column =>
        `${column.hasFaceDown ? '#' : ''}${column.faceUp.map(card => CODES.get(card)).join('')}`,
    );

    return `${columns.join('|')}/${[...position.foundations.values()].join(',')}`;
  }
}
