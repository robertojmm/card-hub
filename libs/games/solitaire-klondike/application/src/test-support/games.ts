import { Uuid } from '@card-hub/domain-driven-design-domain';
import { Card, CardFactory, Rank, Suit } from '@card-hub/playing-cards';
import { PlayerId } from '@card-hub/shared-kernel';
import type { SolitaireKlondikePrimitives } from '@card-hub/solitaire-klondike-domain';

export const STARTED_AT = new Date('2026-01-01T10:00:00.000Z');
export const NOW = new Date('2026-01-01T10:05:00.000Z');
export const PLAYER_ID = PlayerId.generate().toPrimitives();

interface Board {
  columns: { faceDown: string[]; faceUp: string[] }[];
  foundations: Partial<Record<Suit, string[]>>;
  waste: string[];
}

const BOARD: Board = {
  columns: [
    { faceDown: ['K-clubs'], faceUp: ['A-spades'] },
    { faceDown: [], faceUp: ['9-spades'] },
    { faceDown: [], faceUp: ['9-clubs', '8-diamonds', '7-spades'] },
    { faceDown: [], faceUp: ['3-clubs'] },
    { faceDown: [], faceUp: ['4-clubs'] },
    { faceDown: [], faceUp: [] },
    { faceDown: [], faceUp: [] },
  ],
  foundations: { [Suit.Hearts]: ['A-hearts', '2-hearts'] },
  waste: ['5-spades', '3-hearts'],
};

const completeSuit = (suit: Suit) => Object.values(Rank).map(rank => `${rank}-${suit}`);

/** Nothing can move: no black card can go on another, and their aces are face down. */
const DEAD_END: Board = {
  columns: [
    { faceDown: ['A-clubs'], faceUp: ['5-spades'] },
    { faceDown: ['A-spades'], faceUp: ['5-clubs'] },
    { faceDown: [], faceUp: ['6-spades'] },
    { faceDown: [], faceUp: ['6-clubs'] },
    { faceDown: [], faceUp: ['7-spades'] },
    { faceDown: [], faceUp: ['7-clubs'] },
    { faceDown: [], faceUp: ['8-spades'] },
  ],
  foundations: {
    [Suit.Hearts]: completeSuit(Suit.Hearts),
    [Suit.Diamonds]: completeSuit(Suit.Diamonds),
  },
  waste: [],
};

/** One card left, face up: the king of clubs. */
const FINISHABLE: Board = {
  columns: [
    { faceDown: [], faceUp: ['K-clubs'] },
    ...Array.from({ length: 6 }, () => ({ faceDown: [], faceUp: [] })),
  ],
  foundations: {
    [Suit.Spades]: completeSuit(Suit.Spades),
    [Suit.Hearts]: completeSuit(Suit.Hearts),
    [Suit.Diamonds]: completeSuit(Suit.Diamonds),
    [Suit.Clubs]: completeSuit(Suit.Clubs).slice(0, -1),
  },
  waste: [],
};

/** A game that can be finished at once, with every card face up and none left to draw. */
export function createFinishableGame(): SolitaireKlondikePrimitives {
  return build(FINISHABLE, {});
}

/** A game where every move is possible but recycling the waste, as it has cards in the stock. */
export function createGame(
  changes: Partial<SolitaireKlondikePrimitives> = {},
): SolitaireKlondikePrimitives {
  return build(BOARD, changes);
}

/** A game that has come to a dead end, and can be started over. */
export function createDeadEndGame(
  changes: Partial<SolitaireKlondikePrimitives> = {},
): SolitaireKlondikePrimitives {
  return build(DEAD_END, { seed: 7, ...changes });
}

function build(
  board: Board,
  changes: Partial<SolitaireKlondikePrimitives>,
): SolitaireKlondikePrimitives {
  const used = new Set<string>();
  const use = (ids: string[]) =>
    ids.map(id => {
      const [rank, suit] = id.split('-') as [Rank, Suit];
      used.add(id);
      return new Card({ rank, suit }).toPrimitives();
    });

  const columns = board.columns.map(({ faceDown, faceUp }) => ({
    faceDown: use(faceDown),
    faceUp: use(faceUp),
  }));
  const foundations = Object.values(Suit).map(suit => ({
    suit,
    cards: use(board.foundations[suit] ?? []),
  }));
  const waste = use(board.waste);
  const stock = CardFactory.createStandardDeck()
    .getCards()
    .filter(card => !used.has(card.id))
    .map(card => card.toPrimitives());

  return {
    id: Uuid.generate().toPrimitives(),
    playerId: PLAYER_ID,
    drawCount: 1,
    score: 50,
    startedAt: STARTED_AT.toISOString(),
    finishedAt: undefined,
    columns,
    foundations,
    stock,
    waste,
    ...changes,
  };
}

/** The same game once the stock has run out. */
export function createRecyclableGame(): SolitaireKlondikePrimitives {
  const game = createGame();

  return { ...game, stock: [], waste: [...game.stock, ...game.waste] };
}
