import type { Nullish } from '@card-hub/custom-types';
import { Entity, invariant } from '@card-hub/domain-driven-design-domain';
import { Card, type CardPrimitives, Rank, type Suit } from '@card-hub/playing-cards';

import { IllegalMoveException } from '../exceptions';
import { canPlaceOnFoundation, rankValue } from '../rules';

export interface FoundationPrimitives {
  suit: Suit;
  /** From bottom to top. */
  cards: CardPrimitives[];
}

/** Where a suit is completed, from ace to king. Identified by its suit. */
export class Foundation extends Entity<Suit> {
  private readonly cards: Card[];

  constructor(suit: Suit, cards: readonly Card[] = []) {
    super(suit);

    invariant(
      `The ${suit} foundation must ascend from the ace in its suit`,
      cards.every((card, index) => card.suit === suit && rankValue(card) === index + 1),
    );

    this.cards = [...cards];
  }

  static fromPrimitives(primitives: FoundationPrimitives): Foundation {
    return new Foundation(
      primitives.suit,
      primitives.cards.map(card => new Card(card)),
    );
  }

  canPlace(card: Card): boolean {
    return card.suit === this.id && canPlaceOnFoundation(this.cards.length, card);
  }

  place(card: Card): void {
    if (!this.canPlace(card)) {
      throw new IllegalMoveException(`Cannot place ${card} on the ${this.id} foundation`);
    }

    this.cards.push(card);
  }

  /** The top card, without taking it. */
  peek(): Card {
    const card = this.cards.at(-1);

    if (!card) {
      throw new IllegalMoveException(`The ${this.id} foundation is empty`);
    }

    return card;
  }

  /** The top card, if there is any. */
  top(): Nullish<Card> {
    return this.cards.at(-1);
  }

  take(): Card {
    const card = this.peek();

    this.cards.pop();

    return card;
  }

  isComplete(): boolean {
    return this.cards.length === Object.values(Rank).length;
  }

  getCards(): Card[] {
    return [...this.cards];
  }

  toPrimitives(): FoundationPrimitives {
    return { suit: this.id, cards: this.cards.map(card => card.toPrimitives()) };
  }
}
