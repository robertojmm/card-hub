import type { Nullish } from '@card-hub/custom-types';
import { DomainException, invariant, Uuid } from '@card-hub/domain-driven-design-domain';
import {
  Card,
  CardFactory,
  CardGame,
  type CardPrimitives,
  generateSeed,
  isSeed,
  Pile,
  type Seed,
  Suit,
  seededRandom,
} from '@card-hub/playing-cards';
import { PlayerId } from '@card-hub/shared-kernel';

import { DeadEndDetector } from './dead-end-detector';
import { Column, type ColumnPrimitives, Foundation, type FoundationPrimitives } from './entities';
import { IllegalMoveException } from './exceptions';
import { chooseHint, type Hint } from './hint';
import { CARD_TURNED_OVER_POINTS, movePoints, timeBonus, UNDO_PENALTY } from './scoring';
import {
  CardsDrawnDomainEvent,
  CardsMovedDomainEvent,
  CardTurnedOverDomainEvent,
  GameAbandonedDomainEvent,
  GameRestartedDomainEvent,
  GameStartedDomainEvent,
  GameWonDomainEvent,
  MoveUndoneDomainEvent,
  type Place,
  type SolitaireKlondikeDomainEvent,
  WasteRecycledDomainEvent,
} from './solitaire-klondike.domain-events';
import { Score } from './value-objects';

const COLUMN_COUNT = 7;
const CARD_COUNT = 52;

/** How many cards are turned over each time the player draws from the stock. */
export type DrawCount = 1 | 3;

export type GameStatus = 'in-progress' | 'won' | 'abandoned';

/** A move the rules allow: from where, to where, and how many cards. */
export interface LegalMove {
  from: Place;
  /** Nothing is ever moved to the waste. */
  to: Exclude<Place, { type: 'waste' }>;
  amount: number;
}

export interface SolitaireKlondikePrimitives {
  id: string;
  playerId: string;
  drawCount: DrawCount;
  score: number;
  startedAt: string;
  finishedAt: Nullish<string>;
  columns: ColumnPrimitives[];
  foundations: FoundationPrimitives[];
  /** From bottom to top. */
  stock: CardPrimitives[];
  /** From bottom to top. */
  waste: CardPrimitives[];
  /**
   * Fixes the deal, so that the game can be started over. Never shown to the player, who could
   * otherwise work out every face down card. Games saved before it existed have none.
   */
  seed?: Nullish<Seed>;
  /** How many times the game has been started over. Missing in games saved before it existed. */
  restarts?: number;
  /** How many moves have been taken back. Missing in games saved before undoing existed. */
  undos?: number;
  /**
   * How many moves lead from the deal to the cards as they are: those that can be taken back.
   * Missing in games saved before undoing existed, which have none to take back.
   */
  moves?: number;
}

interface Deal {
  columns: Column[];
  foundations: Foundation[];
  stock: Pile;
  waste: Pile;
}

interface SolitaireKlondikeProperties extends Deal {
  id: Uuid;
  playerId: PlayerId;
  drawCount: DrawCount;
  score: Score;
  startedAt: Date;
  finishedAt: Nullish<Date>;
  seed: Nullish<Seed>;
  restarts: number;
  undos: number;
  moves: number;
}

export interface GameOptions {
  playerId: PlayerId;
  now: Date;
  drawCount?: DrawCount;
  /** Fixes the deal. A new one nobody can guess by default. */
  seed?: Seed;
}

export class SolitaireKlondike extends CardGame<SolitaireKlondikeDomainEvent> {
  readonly playerId: PlayerId;
  private readonly drawCount: DrawCount;
  private readonly startedAt: Date;
  private finishedAt: Nullish<Date>;
  private currentScore: Score;
  private readonly seed: Nullish<Seed>;
  private timesRestarted: number;
  private timesUndone: number;
  private movesMade: number;
  private columns: Column[];
  private foundations: Foundation[];
  private stock: Pile;
  private waste: Pile;

  private constructor(props: SolitaireKlondikeProperties) {
    super(props.id);

    invariant(
      'Solitaire Klondike must draw 1 or 3 cards',
      props.drawCount === 1 || props.drawCount === 3,
    );
    invariant('Solitaire Klondike must have 7 columns', props.columns.length === COLUMN_COUNT);

    const suits = Object.values(Suit);
    invariant(
      'Solitaire Klondike must have 4 foundations, one per suit',
      props.foundations.length === suits.length &&
        suits.every(suit => props.foundations.some(foundation => foundation.id === suit)),
    );

    const cards = [...props.columns, ...props.foundations, props.stock, props.waste].flatMap(pile =>
      pile.getCards(),
    );
    invariant(
      'Solitaire Klondike must be played with the 52 different cards of a standard deck',
      cards.length === CARD_COUNT && new Set(cards.map(card => card.id)).size === CARD_COUNT,
    );

    invariant('A game must have a valid start date', !Number.isNaN(props.startedAt.getTime()));
    invariant(
      'A game cannot end before it starts',
      !props.finishedAt || props.finishedAt >= props.startedAt,
    );
    invariant(
      'A game with all of its foundations complete must have ended',
      props.finishedAt || !props.foundations.every(foundation => foundation.isComplete()),
    );
    invariant(
      'A seed must be a whole number from 0 to 2³² − 1',
      props.seed == null || isSeed(props.seed),
    );
    invariant(
      'A game cannot be started over a negative or fractional number of times',
      Number.isInteger(props.restarts) && props.restarts >= 0,
    );
    invariant(
      'A game cannot have a negative or fractional number of moves undone',
      Number.isInteger(props.undos) && props.undos >= 0,
    );
    invariant(
      'A game cannot have a negative or fractional number of moves',
      Number.isInteger(props.moves) && props.moves >= 0,
    );

    this.playerId = props.playerId;
    this.drawCount = props.drawCount;
    this.startedAt = props.startedAt;
    this.finishedAt = props.finishedAt;
    this.currentScore = props.score;
    this.seed = props.seed;
    this.timesRestarted = props.restarts;
    this.timesUndone = props.undos;
    this.movesMade = props.moves;
    this.columns = props.columns;
    this.foundations = props.foundations;
    this.stock = props.stock;
    this.waste = props.waste;
  }

  static initializeGame(options: GameOptions): SolitaireKlondike {
    const seed = options.seed ?? generateSeed();

    const game = new SolitaireKlondike({
      id: Uuid.generate(),
      playerId: options.playerId,
      drawCount: options.drawCount ?? 1,
      score: new Score(0),
      startedAt: options.now,
      finishedAt: undefined,
      seed,
      restarts: 0,
      undos: 0,
      moves: 0,
      ...deal(seed),
    });

    game.apply(
      new GameStartedDomainEvent(
        game.id.toPrimitives(),
        { playerId: game.playerId.toPrimitives(), drawCount: game.drawCount },
        options.now,
      ),
    );

    return game;
  }

  static fromPrimitives(primitives: SolitaireKlondikePrimitives): SolitaireKlondike {
    const toPile = (id: string, cards: CardPrimitives[]) =>
      new Pile({ id, cards: cards.map(card => new Card(card)) });

    return new SolitaireKlondike({
      id: Uuid.fromString(primitives.id),
      playerId: PlayerId.fromString(primitives.playerId),
      drawCount: primitives.drawCount,
      score: new Score(primitives.score),
      startedAt: new Date(primitives.startedAt),
      finishedAt: primitives.finishedAt ? new Date(primitives.finishedAt) : undefined,
      columns: primitives.columns.map((column, index) =>
        Column.fromPrimitives(columnId(index), column),
      ),
      foundations: primitives.foundations.map(foundation => Foundation.fromPrimitives(foundation)),
      stock: toPile('stock', primitives.stock),
      waste: toPile('waste', primitives.waste),
      seed: primitives.seed,
      restarts: primitives.restarts ?? 0,
      undos: primitives.undos ?? 0,
      moves: primitives.moves ?? 0,
    });
  }

  get status(): GameStatus {
    if (!this.finishedAt) {
      return 'in-progress';
    }

    return this.hasCompletedFoundations() ? 'won' : 'abandoned';
  }

  get score(): number {
    return this.currentScore.toPrimitives();
  }

  /** How many times the game has been started over. */
  get restarts(): number {
    return this.timesRestarted;
  }

  /** How many moves have been taken back. */
  get undos(): number {
    return this.timesUndone;
  }

  /** Whether {@link undo} is allowed: while in progress, if a move was made since the deal. */
  canUndo(): boolean {
    return this.status === 'in-progress' && this.movesMade > 0;
  }

  /** Whether {@link restart} is allowed: only at a dead end, and only if the deal can be repeated. */
  canRestart(): boolean {
    return this.seed != null && this.isDeadEnd();
  }

  /**
   * Whether {@link finish} is allowed: with nothing left in the stock or the waste, nor face down,
   * the game is won by just moving the cards up.
   */
  canFinish(): boolean {
    return (
      this.status === 'in-progress' &&
      this.stock.isEmpty() &&
      this.waste.isEmpty() &&
      this.columns.every(column => column.getCards().length === column.faceUpCount)
    );
  }

  /**
   * Sends every card left to its foundation, one move at a time, each scoring as usual: always
   * the lowest card that fits, and of those, the leftmost. The lowest card left always fits, since
   * the columns descend.
   */
  finish(now: Date): void {
    this.assertInProgress();
    this.assertAlreadyStarted(now);

    if (!this.canFinish()) {
      throw new IllegalMoveException(
        'The game can only be finished with the stock and the waste empty, and no card face down',
      );
    }

    while (this.status === 'in-progress') {
      this.moveColumnToFoundation(this.nextToFinish(), now);
    }
  }

  /** In progress, but impossible to win whatever the player does. */
  isDeadEnd(): boolean {
    return this.status === 'in-progress' && new DeadEndDetector(this.toPrimitives()).isDeadEnd();
  }

  /**
   * Every move of cards the rules allow right now, which is none once the game is over. Drawing
   * from the stock and recycling the waste are left out: they are always there to try.
   */
  legalMoves(): LegalMove[] {
    if (this.status !== 'in-progress') {
      return [];
    }

    return this.movableCards().flatMap(({ from, cards }) => {
      const [first] = cards;
      const toFoundation: LegalMove[] =
        from.type !== 'foundation' &&
        cards.length === 1 &&
        this.getFoundation(first.suit).canPlace(first)
          ? [{ from, to: { type: 'foundation', suit: first.suit }, amount: 1 }]
          : [];
      const toColumns = this.columns.flatMap((column, index): LegalMove[] =>
        (from.type === 'column' && from.index === index) || !column.canPlace(cards)
          ? []
          : [{ from, to: { type: 'column', index }, amount: cards.length }],
      );

      return [...toFoundation, ...toColumns];
    });
  }

  /** A move worth making, for a player who asks. None once the game is over, or when stuck. */
  hint(): Hint | undefined {
    return this.status === 'in-progress'
      ? chooseHint(this.legalMoves(), this.toPrimitives())
      : undefined;
  }

  /** Turns over cards from the stock to the waste: as many as the draw count, or those left. */
  drawFromStock(): void {
    this.assertInProgress();

    if (this.stock.isEmpty()) {
      throw new IllegalMoveException('The stock is empty');
    }

    const amount = Math.min(this.drawCount, this.stock.remainingCards);

    const cards = this.stock.drawCards(amount);

    this.waste.addCards(cards);
    this.movesMade++;
    this.apply(
      new CardsDrawnDomainEvent(this.id.toPrimitives(), {
        cards: cards.map(card => card.toPrimitives()),
      }),
    );
  }

  /** Turns the whole waste back into the stock once the latter runs out. There is no limit. */
  recycleWaste(): void {
    this.assertInProgress();

    if (!this.stock.isEmpty()) {
      throw new IllegalMoveException('The waste cannot be recycled until the stock is empty');
    }
    if (this.waste.isEmpty()) {
      throw new IllegalMoveException('The waste is empty');
    }

    this.stock.addCards(this.waste.drawCards(this.waste.remainingCards));
    this.movesMade++;
    this.apply(new WasteRecycledDomainEvent(this.id.toPrimitives(), {}));
  }

  moveWasteToColumn(columnIndex: number): void {
    this.assertInProgress();

    const column = this.getColumn(columnIndex);
    const card = this.peekWaste();

    column.place([card]);
    this.waste.drawCard();
    this.applyMove([card], { type: 'waste' }, { type: 'column', index: columnIndex });
  }

  moveWasteToFoundation(now: Date): void {
    this.assertInProgress();
    this.assertAlreadyStarted(now);

    const card = this.peekWaste();

    this.getFoundation(card.suit).place(card);
    this.waste.drawCard();
    this.applyMove([card], { type: 'waste' }, { type: 'foundation', suit: card.suit }, now);
    this.winIfComplete(now);
  }

  /** Moves the topmost face up cards of a column, keeping their order. */
  moveColumnToColumn(fromIndex: number, toIndex: number, amount = 1): void {
    this.assertInProgress();

    const from = this.getColumn(fromIndex);
    const to = this.getColumn(toIndex);

    // Checked before taking, so that a rejected move leaves the source column untouched.
    to.assertCanPlace(from.peek(amount));

    const { cards, turnedOver } = from.take(amount);

    to.place(cards);
    this.applyMove(cards, { type: 'column', index: fromIndex }, { type: 'column', index: toIndex });
    this.applyTurnedOver(turnedOver, fromIndex);
  }

  moveColumnToFoundation(columnIndex: number, now: Date): void {
    this.assertInProgress();
    this.assertAlreadyStarted(now);

    const column = this.getColumn(columnIndex);
    const [card] = column.peek(1);

    this.getFoundation(card.suit).place(card);

    const { turnedOver } = column.take(1);

    this.applyMove(
      [card],
      { type: 'column', index: columnIndex },
      { type: 'foundation', suit: card.suit },
      now,
    );
    this.applyTurnedOver(turnedOver, columnIndex, now);
    this.winIfComplete(now);
  }

  moveFoundationToColumn(suit: Suit, columnIndex: number): void {
    this.assertInProgress();

    const foundation = this.getFoundation(suit);
    const card = foundation.peek();

    this.getColumn(columnIndex).place([card]);
    foundation.take();
    this.applyMove([card], { type: 'foundation', suit }, { type: 'column', index: columnIndex });
  }

  abandon(now: Date): void {
    this.assertInProgress();
    this.assertAlreadyStarted(now);

    this.finishedAt = now;
    this.apply(
      new GameAbandonedDomainEvent(
        this.id.toPrimitives(),
        { playerId: this.playerId.toPrimitives(), score: this.score },
        now,
      ),
    );
  }

  /**
   * Deals the same cards again, back to no points. The clock keeps running from the first start,
   * so repeating costs part of the time bonus, and the game is marked as started over.
   */
  restart(now: Date): void {
    this.assertInProgress();
    this.assertAlreadyStarted(now);

    if (this.seed == null || !this.isDeadEnd()) {
      throw new IllegalMoveException('The game can only be started over at a dead end');
    }

    const { columns, foundations, stock, waste } = deal(this.seed);
    this.columns = columns;
    this.foundations = foundations;
    this.stock = stock;
    this.waste = waste;
    this.currentScore = new Score(0);
    this.movesMade = 0;
    this.timesRestarted++;
    this.apply(
      new GameRestartedDomainEvent(
        this.id.toPrimitives(),
        { playerId: this.playerId.toPrimitives(), restarts: this.timesRestarted },
        now,
      ),
    );
  }

  /**
   * Takes the last move back, leaving the cards as they were before it: as in `previous`, which is
   * this game as it was saved then. The points the move gave are lost, and each move taken back
   * costs {@link UNDO_PENALTY} more. The clock, the restarts and the undos carry on.
   */
  undo(previous: SolitaireKlondikePrimitives, now: Date): void {
    this.assertInProgress();
    this.assertAlreadyStarted(now);

    if (!this.canUndo()) {
      throw new IllegalMoveException('There is no move to undo');
    }

    const before = SolitaireKlondike.fromPrimitives(previous);

    if (
      before.id.toPrimitives() !== this.id.toPrimitives() ||
      before.status !== 'in-progress' ||
      before.restarts !== this.restarts ||
      before.movesMade !== this.movesMade - 1
    ) {
      throw new IllegalMoveException('That is not how the game was before its last move');
    }

    this.columns = before.columns;
    this.foundations = before.foundations;
    this.stock = before.stock;
    this.waste = before.waste;
    this.movesMade = before.movesMade;
    this.timesUndone++;
    // Its score already paid for the moves undone before it was saved, not for those undone since.
    this.currentScore = before.currentScore.add(
      -UNDO_PENALTY * (this.timesUndone - before.timesUndone),
    );
    this.apply(
      new MoveUndoneDomainEvent(
        this.id.toPrimitives(),
        { playerId: this.playerId.toPrimitives(), undos: this.timesUndone },
        now,
      ),
    );
  }

  toPrimitives(): SolitaireKlondikePrimitives {
    return {
      id: this.id.toPrimitives(),
      playerId: this.playerId.toPrimitives(),
      drawCount: this.drawCount,
      score: this.score,
      startedAt: this.startedAt.toISOString(),
      finishedAt: this.finishedAt?.toISOString(),
      columns: this.columns.map(column => column.toPrimitives()),
      foundations: this.foundations.map(foundation => foundation.toPrimitives()),
      stock: this.stock.getCards().map(card => card.toPrimitives()),
      waste: this.waste.getCards().map(card => card.toPrimitives()),
      seed: this.seed,
      restarts: this.timesRestarted,
      undos: this.timesUndone,
      moves: this.movesMade,
    };
  }

  private applyMove(cards: readonly Card[], from: Place, to: Place, now?: Date): void {
    this.movesMade++;
    this.currentScore = this.currentScore.add(movePoints(from, to));
    this.apply(
      new CardsMovedDomainEvent(
        this.id.toPrimitives(),
        { cards: cards.map(card => card.toPrimitives()), from, to },
        now,
      ),
    );
  }

  private applyTurnedOver(card: Nullish<Card>, columnIndex: number, now?: Date): void {
    if (!card) {
      return;
    }

    this.currentScore = this.currentScore.add(CARD_TURNED_OVER_POINTS);
    this.apply(
      new CardTurnedOverDomainEvent(
        this.id.toPrimitives(),
        { card: card.toPrimitives(), columnIndex },
        now,
      ),
    );
  }

  private winIfComplete(now: Date): void {
    if (!this.hasCompletedFoundations()) {
      return;
    }

    this.finishedAt = now;
    this.currentScore = this.currentScore.add(timeBonus(this.startedAt, now));
    this.apply(
      new GameWonDomainEvent(
        this.id.toPrimitives(),
        { playerId: this.playerId.toPrimitives(), score: this.score },
        now,
      ),
    );
  }

  private hasCompletedFoundations(): boolean {
    return this.foundations.every(foundation => foundation.isComplete());
  }

  private assertInProgress(): void {
    if (this.status !== 'in-progress') {
      throw new IllegalMoveException('The game is already over');
    }
  }

  private assertAlreadyStarted(now: Date): void {
    invariant('A game cannot be played before it starts', now >= this.startedAt);
  }

  /** What can be taken: the top of the waste and of each foundation, and any face up run. */
  private movableCards(): { from: Place; cards: Card[] }[] {
    const movable: { from: Place; cards: Card[] }[] = [];

    if (!this.waste.isEmpty()) {
      movable.push({ from: { type: 'waste' }, cards: [this.waste.checkTopCard()] });
    }

    this.columns.forEach((column, index) => {
      for (let amount = 1; amount <= column.faceUpCount; amount++) {
        movable.push({ from: { type: 'column', index }, cards: column.peek(amount) });
      }
    });

    for (const foundation of this.foundations) {
      const top = foundation.top();

      if (top) {
        movable.push({ from: { type: 'foundation', suit: foundation.id }, cards: [top] });
      }
    }

    return movable;
  }

  /** The column whose top card goes up next when finishing. See {@link finish}. */
  private nextToFinish(): number {
    let best: { index: number; height: number } | undefined;

    this.columns.forEach((column, index) => {
      const [top] = column.faceUpCount > 0 ? column.peek(1) : [];
      const foundation = top && this.getFoundation(top.suit);

      if (foundation?.canPlace(top)) {
        const height = foundation.getCards().length;
        if (!best || height < best.height) {
          best = { index, height };
        }
      }
    });

    if (!best) {
      throw new DomainException('No card can go up to the foundations');
    }

    return best.index;
  }

  private peekWaste(): Card {
    if (this.waste.isEmpty()) {
      throw new IllegalMoveException('The waste is empty');
    }

    return this.waste.checkTopCard();
  }

  private getColumn(index: number): Column {
    const column = this.columns[index];

    if (!column) {
      throw new DomainException(`Unknown column: '${index}'`);
    }

    return column;
  }

  private getFoundation(suit: Suit): Foundation {
    const foundation = this.foundations.find(candidate => candidate.id === suit);

    if (!foundation) {
      throw new DomainException(`Unknown foundation: '${suit}'`);
    }

    return foundation;
  }
}

function columnId(index: number): string {
  return `column-${index}`;
}

/** The cards of a standard deck shuffled with the seed: always the same for the same seed. */
function deal(seed: Seed): Deal {
  const deck = CardFactory.createStandardDeck();
  deck.shuffle(seededRandom(seed));

  return {
    columns: Array.from({ length: COLUMN_COUNT }, (_, index) =>
      Column.deal(columnId(index), deck.drawNextCards(index + 1)),
    ),
    foundations: Object.values(Suit).map(suit => new Foundation(suit)),
    stock: new Pile({ id: 'stock', cards: deck.drawNextCards(deck.remainingCards) }),
    waste: new Pile({ id: 'waste', cards: [] }),
  };
}
