import { Deck } from './entities';
import { Rank, Suit } from './enums';
import { Card } from './value-objects';

export class CardFactory {
  static createStandardDeck(): Deck {
    const suits = Object.values(Suit);
    const ranks = Object.values(Rank);

    return new Deck(suits.flatMap(suit => ranks.map(rank => new Card({ suit, rank }))));
  }
}
