import { invariant, ValueObject } from '@card-games/domain-driven-design-domain';

import { Color, Rank, Suit } from '../enums';

export interface CardPrimitives {
  rank: Rank;
  suit: Suit;
}

export class Card extends ValueObject<CardPrimitives> {
  constructor(props: CardPrimitives) {
    super(props);

    invariant(`Unknown rank: '${props.rank}'`, Object.values(Rank).includes(props.rank));
    invariant(`Unknown suit: '${props.suit}'`, Object.values(Suit).includes(props.suit));
  }

  /** Unique within a standard deck. */
  get id(): string {
    return `${this.rank}-${this.suit}`;
  }

  get rank(): Rank {
    return this.props.rank;
  }

  get suit(): Suit {
    return this.props.suit;
  }

  get color(): Color {
    return this.suit === Suit.Hearts || this.suit === Suit.Diamonds ? Color.Red : Color.Black;
  }

  isEqualTo(other: Card): boolean {
    return this.id === other.id;
  }

  toPrimitives(): CardPrimitives {
    return {
      rank: this.props.rank,
      suit: this.props.suit,
    };
  }

  toString(): string {
    return `${this.rank} of ${this.suit}`;
  }
}
