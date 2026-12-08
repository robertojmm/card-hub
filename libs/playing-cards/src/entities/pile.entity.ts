import { DomainException, Entity } from '@card-games/domain-driven-design-domain';

import type { Card } from '../value-objects/card.value-object';

interface PileProperties {
  id: string;
  /** From bottom to top. */
  cards: readonly Card[];
}

export class Pile extends Entity<string> {
  private readonly cards: Card[];

  constructor(props: PileProperties) {
    super(props.id);

    this.cards = [...props.cards];
  }

  drawCard(): Card {
    return this.drawCards(1)[0];
  }

  /** Draws from the top of the pile. The first card returned is the first one drawn. */
  drawCards(amount: number): Card[] {
    if (!Number.isInteger(amount) || amount < 0 || amount > this.cards.length) {
      throw new DomainException(`Cannot draw ${amount} cards: ${this.cards.length} left in Pile`);
    }

    return this.cards.splice(this.cards.length - amount).reverse();
  }

  addCard(card: Card, position: 'top' | 'bottom' = 'top'): void {
    if (position === 'top') {
      this.cards.push(card);
    } else {
      this.cards.unshift(card);
    }
  }

  /** Adds the cards to the top, one by one: the last one ends up as the top card. */
  addCards(cards: readonly Card[]): void {
    this.cards.push(...cards);
  }

  checkTopCard(): Card {
    const card = this.cards.at(-1);

    if (!card) {
      throw new DomainException('No cards left in Pile');
    }

    return card;
  }

  /** From bottom to top. */
  getCards(): Card[] {
    return [...this.cards];
  }

  get remainingCards(): number {
    return this.cards.length;
  }

  isEmpty(): boolean {
    return this.cards.length === 0;
  }
}
