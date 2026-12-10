import { DomainEvent } from '@card-hub/domain-driven-design-domain';
import type { CardPrimitives, Suit } from '@card-hub/playing-cards';

import type { DrawCount } from './solitaire-klondike.game';

export type Place =
  | { type: 'waste' }
  | { type: 'column'; index: number }
  | { type: 'foundation'; suit: Suit };

export class GameStartedDomainEvent extends DomainEvent<{
  playerId: string;
  drawCount: DrawCount;
}> {
  readonly type = 'games.solitaire-klondike.game-started';
}

export class CardsDrawnDomainEvent extends DomainEvent<{ cards: CardPrimitives[] }> {
  readonly type = 'games.solitaire-klondike.cards-drawn';
}

export class WasteRecycledDomainEvent extends DomainEvent<Record<string, never>> {
  readonly type = 'games.solitaire-klondike.waste-recycled';
}

export class CardsMovedDomainEvent extends DomainEvent<{
  cards: CardPrimitives[];
  from: Place;
  to: Place;
}> {
  readonly type = 'games.solitaire-klondike.cards-moved';
}

export class CardTurnedOverDomainEvent extends DomainEvent<{
  card: CardPrimitives;
  columnIndex: number;
}> {
  readonly type = 'games.solitaire-klondike.card-turned-over';
}

export class GameWonDomainEvent extends DomainEvent<{ playerId: string; score: number }> {
  readonly type = 'games.solitaire-klondike.game-won';
}

export class GameAbandonedDomainEvent extends DomainEvent<{ playerId: string; score: number }> {
  readonly type = 'games.solitaire-klondike.game-abandoned';
}

export class GameRestartedDomainEvent extends DomainEvent<{ playerId: string; restarts: number }> {
  readonly type = 'games.solitaire-klondike.game-restarted';
}

export class MoveUndoneDomainEvent extends DomainEvent<{ playerId: string; undos: number }> {
  readonly type = 'games.solitaire-klondike.move-undone';
}

export type SolitaireKlondikeDomainEvent =
  | GameStartedDomainEvent
  | CardsDrawnDomainEvent
  | WasteRecycledDomainEvent
  | CardsMovedDomainEvent
  | CardTurnedOverDomainEvent
  | GameWonDomainEvent
  | GameAbandonedDomainEvent
  | GameRestartedDomainEvent
  | MoveUndoneDomainEvent;
