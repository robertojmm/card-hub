import type { Nullish } from '@card-hub/custom-types';
import { Entity, invariant } from '@card-hub/domain-driven-design-domain';
import { Card, type CardPrimitives, Rank } from '@card-hub/playing-cards';

import { IllegalMoveException } from '../exceptions';
import { canFollowInColumn, isColumnSequence } from '../rules';

export interface ColumnPrimitives {
  /** From bottom to top. */
  faceDown: CardPrimitives[];
  /** From bottom to top. They lie over the face down ones. */
  faceUp: CardPrimitives[];
}

interface ColumnProperties {
  id: string;
  faceDown: readonly Card[];
  faceUp: readonly Card[];
}

/** One of the piles of the tableau, where sequences of face up cards are built. */
export class Column extends Entity<string> {
  private readonly faceDown: Card[];
  private readonly faceUp: Card[];

  constructor(props: ColumnProperties) {
    super(props.id);

    invariant(
      'The top card of a column must be face up',
      props.faceUp.length > 0 || props.faceDown.length === 0,
    );
    invariant(
      'Face up cards of a column must descend alternating colors',
      isColumnSequence(props.faceUp),
    );

    this.faceDown = [...props.faceDown];
    this.faceUp = [...props.faceUp];
  }

  /** Lays the cards face down except for the last one. */
  static deal(id: string, cards: readonly Card[]): Column {
    return new Column({ id, faceDown: cards.slice(0, -1), faceUp: cards.slice(-1) });
  }

  static fromPrimitives(id: string, primitives: ColumnPrimitives): Column {
    return new Column({
      id,
      faceDown: primitives.faceDown.map(card => new Card(card)),
      faceUp: primitives.faceUp.map(card => new Card(card)),
    });
  }

  /** The topmost face up cards, from bottom to top, without taking them. */
  peek(amount: number): Card[] {
    if (!Number.isInteger(amount) || amount < 1 || amount > this.faceUp.length) {
      throw new IllegalMoveException(
        `Cannot take ${amount} cards from ${this.id}: it has ${this.faceUp.length} face up`,
      );
    }

    return this.faceUp.slice(-amount);
  }

  /** Takes the topmost face up cards, turning over the card they uncover. */
  take(amount: number): { cards: Card[]; turnedOver: Nullish<Card> } {
    const cards = this.peek(amount);

    this.faceUp.splice(-amount);

    const turnedOver = this.faceUp.length === 0 ? this.faceDown.pop() : undefined;

    if (turnedOver) {
      this.faceUp.push(turnedOver);
    }

    return { cards, turnedOver };
  }

  /** How many cards could be taken from it, together. */
  get faceUpCount(): number {
    return this.faceUp.length;
  }

  canPlace(cards: readonly Card[]): boolean {
    const first = cards.at(0);
    const top = this.faceUp.at(-1);
    const fits = first && (top ? canFollowInColumn(top, first) : first.rank === Rank.King);

    return Boolean(fits) && isColumnSequence(cards);
  }

  assertCanPlace(cards: readonly Card[]): void {
    if (!this.canPlace(cards)) {
      throw new IllegalMoveException(
        `Cannot place ${cards.join(', ')} on ${this.faceUp.at(-1) ?? 'an empty column'}`,
      );
    }
  }

  place(cards: readonly Card[]): void {
    this.assertCanPlace(cards);

    this.faceUp.push(...cards);
  }

  getCards(): Card[] {
    return [...this.faceDown, ...this.faceUp];
  }

  toPrimitives(): ColumnPrimitives {
    return {
      faceDown: this.faceDown.map(card => card.toPrimitives()),
      faceUp: this.faceUp.map(card => card.toPrimitives()),
    };
  }
}
