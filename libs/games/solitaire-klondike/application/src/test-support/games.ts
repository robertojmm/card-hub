import { Uuid } from '@card-games/domain-driven-design-domain';
import { Card, CardFactory, type Rank, Suit } from '@card-games/playing-cards';
import { PlayerId } from '@card-games/shared-kernel';
import type { SolitaireKlondikePrimitives } from '@card-games/solitaire-klondike-domain';

export const STARTED_AT = new Date('2026-01-01T10:00:00.000Z');
export const NOW = new Date('2026-01-01T10:05:00.000Z');
export const PLAYER_ID = PlayerId.generate().toPrimitives();

const BOARD = {
  columns: [
    { faceDown: ['K-clubs'], faceUp: ['A-spades'] },
    { faceDown: [], faceUp: ['9-spades'] },
    { faceDown: [], faceUp: ['9-clubs', '8-diamonds', '7-spades'] },
    { faceDown: [], faceUp: ['3-clubs'] },
    { faceDown: [], faceUp: ['4-clubs'] },
    { faceDown: [], faceUp: [] },
    { faceDown: [], faceUp: [] },
  ],
  hearts: ['A-hearts', '2-hearts'],
  waste: ['5-spades', '3-hearts'],
};

/** A game where every move is possible but recycling the waste, as it has cards in the stock. */
export function createGame(
  changes: Partial<SolitaireKlondikePrimitives> = {},
): SolitaireKlondikePrimitives {
  const used = new Set<string>();
  const use = (ids: string[]) =>
    ids.map(id => {
      const [rank, suit] = id.split('-') as [Rank, Suit];
      used.add(id);
      return new Card({ rank, suit }).toPrimitives();
    });

  const columns = BOARD.columns.map(({ faceDown, faceUp }) => ({
    faceDown: use(faceDown),
    faceUp: use(faceUp),
  }));
  const foundations = Object.values(Suit).map(suit => ({
    suit,
    cards: suit === Suit.Hearts ? use(BOARD.hearts) : [],
  }));
  const waste = use(BOARD.waste);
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
