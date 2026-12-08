import { Uuid } from '@card-games/domain-driven-design-domain';
import { CardFactory, Rank, Suit } from '@card-games/playing-cards';
import { PlayerId } from '@card-games/shared-kernel';

import {
  type DrawCount,
  type GameOptions,
  SolitaireKlondike,
  type SolitaireKlondikePrimitives,
} from '../solitaire-klondike.game';
import { cards, codes } from './cards';

export const STARTED_AT = new Date('2026-01-01T10:00:00.000Z');
/** Five minutes later: winning at this time gives a bonus of 233 points. */
export const NOW = new Date('2026-01-01T10:05:00.000Z');

interface GameSetup {
  score?: number;
  finishedAt?: Date;
  drawCount?: DrawCount;
  /** Columns by position. Those left out are empty. */
  columns?: Record<number, { faceDown?: string; faceUp: string }>;
  /** How many cards each foundation has. */
  foundations?: Partial<Record<Suit, number>>;
  waste?: string;
  /** Where the cards not mentioned go. Defaults to the stock. */
  restTo?: 'stock' | 'waste';
}

export function gamePrimitives(setup: GameSetup = {}): SolitaireKlondikePrimitives {
  const used = new Set<string>();
  const use = (list: string) =>
    cards(list).map(card => {
      used.add(card.id);
      return card.toPrimitives();
    });

  const columns = Array.from({ length: 7 }, (_, index) => ({
    faceDown: use(setup.columns?.[index]?.faceDown ?? ''),
    faceUp: use(setup.columns?.[index]?.faceUp ?? ''),
  }));
  const foundations = Object.values(Suit).map(suit => ({
    suit,
    cards: use(
      codes(
        Object.values(Rank)
          .slice(0, setup.foundations?.[suit] ?? 0)
          .map(rank => ({ rank, suit })),
      ),
    ),
  }));
  const waste = use(setup.waste ?? '');
  const rest = CardFactory.createStandardDeck()
    .getCards()
    .filter(card => !used.has(card.id))
    .map(card => card.toPrimitives());
  const restToWaste = setup.restTo === 'waste';

  return {
    id: Uuid.generate().toPrimitives(),
    playerId: PlayerId.generate().toPrimitives(),
    drawCount: setup.drawCount ?? 1,
    score: setup.score ?? 0,
    startedAt: STARTED_AT.toISOString(),
    finishedAt: setup.finishedAt?.toISOString(),
    columns,
    foundations,
    stock: restToWaste ? [] : rest,
    waste: restToWaste ? [...rest, ...waste] : waste,
  };
}

export function createGame(setup?: GameSetup): SolitaireKlondike {
  return SolitaireKlondike.fromPrimitives(gamePrimitives(setup));
}

export function startGame(
  options: Partial<GameOptions> = {},
  deck = CardFactory.createStandardDeck(),
): SolitaireKlondike {
  return SolitaireKlondike.initializeGame(deck, {
    playerId: PlayerId.generate(),
    now: STARTED_AT,
    ...options,
  });
}

/** Compact picture of a game, easy to assert on. */
export function look(game: SolitaireKlondike) {
  const primitives = game.toPrimitives();

  return {
    columns: primitives.columns.map(column => `${codes(column.faceDown)}|${codes(column.faceUp)}`),
    foundations: Object.fromEntries(
      primitives.foundations.map(({ suit, cards }) => [suit, cards.length]),
    ) as Record<Suit, number>,
    stock: codes(primitives.stock),
    waste: codes(primitives.waste),
  };
}
