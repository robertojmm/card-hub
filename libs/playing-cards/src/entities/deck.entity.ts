import { DomainException } from '@card-games/domain-driven-design-domain';

import type { RandomSource } from '../random-source';
import type { Card } from '../value-objects/card.value-object';

/** Cards yet to be dealt. It has no identity: it only lives while a game is being set up. */
export class Deck {
  private readonly cards: Card[];

  constructor(cards: readonly Card[]) {
    this.cards = [...cards];
  }

  /** Fisher-Yates shuffle. */
  shuffle(random: RandomSource = Math.random): void {
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));

      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  drawNextCard(): Card {
    return this.drawNextCards(1)[0];
  }

  /** Draws from the top of the deck. The first card returned is the first one drawn. */
  drawNextCards(amount: number): Card[] {
    this.assertCanDraw(amount);

    return this.cards.splice(this.cards.length - amount).reverse();
  }

  drawRandomCard(random: RandomSource = Math.random): Card {
    return this.drawRandomCards(1, random)[0];
  }

  drawRandomCards(amount: number, random: RandomSource = Math.random): Card[] {
    this.assertCanDraw(amount);

    return Array.from(
      { length: amount },
      () => this.cards.splice(Math.floor(random() * this.cards.length), 1)[0],
    );
  }

  getCards(): Card[] {
    return [...this.cards];
  }

  get remainingCards(): number {
    return this.cards.length;
  }

  isEmpty(): boolean {
    return this.cards.length === 0;
  }

  private assertCanDraw(amount: number): void {
    if (!Number.isInteger(amount) || amount < 0 || amount > this.cards.length) {
      throw new DomainException(`Cannot draw ${amount} cards: ${this.cards.length} left in Deck`);
    }
  }
}
