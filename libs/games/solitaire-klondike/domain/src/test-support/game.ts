import { Uuid } from '@card-hub/domain-driven-design-domain';
import { CardFactory, Rank, Suit } from '@card-hub/playing-cards';
import { PlayerId } from '@card-hub/shared-kernel';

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

/**
 * A game where nothing can move: only black cards are left out of the foundations, none can go on
 * another, and their aces are face down.
 */
export const DEAD_END = {
  foundations: { [Suit.Hearts]: 13, [Suit.Diamonds]: 13 },
  columns: {
    0: { faceDown: 'AC', faceUp: '5S' },
    1: { faceDown: 'AS', faceUp: '5C' },
    2: { faceUp: '6S' },
    3: { faceUp: '6C' },
    4: { faceUp: '7S' },
    5: { faceUp: '7C' },
    6: { faceUp: '8S' },
  },
} satisfies GameSetup;

export interface GameSetup {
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
  /** Left out by default, like in games saved before seeds existed. */
  seed?: number;
  restarts?: number;
  undos?: number;
  /** Left out by default, like in games saved before undoing existed. */
  moves?: number;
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
    seed: setup.seed,
    restarts: setup.restarts,
    undos: setup.undos,
    moves: setup.moves,
  };
}

export function createGame(setup?: GameSetup): SolitaireKlondike {
  return SolitaireKlondike.fromPrimitives(gamePrimitives(setup));
}

export function startGame(options: Partial<GameOptions> = {}): SolitaireKlondike {
  return SolitaireKlondike.initializeGame({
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
