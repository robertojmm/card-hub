import {
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { type SyntheticEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { performanceRecorder } from '../../debug/performance-recorder';
import type { CardDeck } from '../../playing-cards/card-decks';
import { CardImage, preloadCards } from '../../playing-cards/card-image';
import type { Card } from '../../playing-cards/types';
import { playSound } from '../../sound/sound-effects';
import { isLegal, pickMove } from '../legal-moves';
import { turnedOver } from '../turned-over';
import type { Game, Move, MoveSource, MoveTarget } from '../types';
import { dealKeyOf } from '../use-game';
import { prefersReducedMotion, returnToPlace, shake } from './card-animations';
import { Column } from './column';
import { type Deal, dealCards } from './deal';
import type { DragData } from './draggable-card';
import { Foundation } from './foundation';
import { FACE_UP_GAP, overlap } from './overlap';
import { Stock } from './stock';
import { Waste } from './waste';

interface BoardProps {
  game: Game;
  isBusy: boolean;
  /** The deal just started or started over, which is dealt from the stock. */
  justDealt?: string;
  deck: CardDeck;
  draw: () => void;
  recycle: () => void;
  move: (move: Move) => void;
}

export function Board({ game, isBusy, justDealt, deck, draw, recycle, move }: BoardProps) {
  const [draggedCards, setDraggedCards] = useState<Card[]>([]);
  const turned = useTurnedOver(game);
  const { boardRef, isDealing, skipDeal } = useDeal(game, justDealt, deck);
  const dealt = useMemo(
    () => new Set(game.columns.flatMap(column => column.faceUp.map(card => card.id))),
    [game],
  );
  // So that clicks are not mistaken for drags.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const handleDragStart = ({ active }: DragStartEvent) => {
    performanceRecorder.record('drag', `start ${ids((active.data.current as DragData).cards)}`);
    setDraggedCards((active.data.current as DragData).cards);
  };

  const handleDragEnd = ({ active, over, delta }: DragEndEvent) => {
    performanceRecorder.record('drag', `end over ${over?.id ?? 'nothing'}`);
    setDraggedCards([]);

    const { from, cards } = active.data.current as DragData;
    const to = (over?.data.current as { to: MoveTarget } | undefined)?.to;
    const attempt = to && { from, to, amount: cards.length };

    if (attempt && isLegal(game, attempt)) {
      move(attempt);
    } else {
      const isRefused = to !== undefined && !isWhereItWas(from, to);
      returnToPlace(ids(cards), delta, isRefused);

      if (isRefused) {
        playSound('refuse');
      }
    }
  };

  const play = ({ from, cards }: DragData) => {
    const found = pickMove(game, from, cards.length);

    if (found) {
      move(found);
    } else {
      shake(ids(cards));
      playSound('refuse');
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={detectCollision}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDraggedCards([])}
    >
      {/* While dealing, the first touch or key puts every card in its place, and does no more. */}
      <main
        ref={boardRef}
        onPointerDownCapture={skipDeal}
        onClickCapture={skipDeal}
        onKeyDownCapture={skipDeal}
        className="mx-auto grid grow grid-cols-[repeat(7,var(--card-width))] grid-rows-[auto_1fr] gap-x-(--gap) gap-y-6 pb-6"
      >
        <Stock game={game} draw={draw} recycle={recycle} />
        <div className="col-span-2">
          <Waste game={game} isBusy={isBusy} turnedOver={turned} play={play} />
        </div>
        {game.foundations.map(foundation => (
          <Foundation key={foundation.suit} foundation={foundation} isBusy={isBusy} />
        ))}

        {game.columns.map((column, index) => (
          <Column
            key={index}
            column={column}
            index={index}
            isBusy={isBusy}
            turnedOver={isDealing ? dealt : turned}
            turnedFrom={isDealing ? 'deal' : undefined}
            play={play}
          />
        ))}
      </main>

      <DragOverlay dropAnimation={null} className="cursor-grabbing">
        {draggedCards.length > 0 &&
          draggedCards.map((card, position) => (
            <div key={card.id} style={position > 0 ? overlap(FACE_UP_GAP) : undefined}>
              <CardImage card={card} />
            </div>
          ))}
      </DragOverlay>
    </DndContext>
  );
}

const detectCollision: CollisionDetection = args => {
  const collisions = pointerWithin(args);

  return collisions.length > 0 ? collisions : rectIntersection(args);
};

/** Dropped back on its own pile: not a mistake, but a change of mind. */
function isWhereItWas(from: MoveSource, to: MoveTarget): boolean {
  return (
    (from.type === 'column' && to.type === 'column' && from.index === to.index) ||
    (from.type === 'foundation' && to.type === 'foundation')
  );
}

function ids(cards: Card[]): string[] {
  return cards.map(({ id }) => id);
}

/**
 * The cards turned over by the last change of the game. Cards uncovered in a column are only
 * known once the API answers, so they sound then; drawing already sounded as the player clicked.
 */
function useTurnedOver(game: Game): Set<string> {
  const previous = useRef<Game>(undefined);
  const turned = useMemo(() => turnedOver(previous.current, game), [game]);

  useEffect(() => {
    previous.current = game;

    const shown = new Set(game.columns.flatMap(column => column.faceUp.map(card => card.id)));
    if ([...turned].some(id => shown.has(id))) {
      playSound('flip');
    }
  }, [game, turned]);

  return turned;
}

/**
 * Deals the cards from the stock when a game has just been started or started over here. Until
 * the deal is over, the player cannot play: a touch or a key only finishes it at once.
 */
function useDeal(game: Game, justDealt: string | undefined, deck: CardDeck) {
  const boardRef = useRef<HTMLElement>(null);
  const deal = useRef<Deal>(undefined);
  const [finished, setFinished] = useState<string>();
  const key = dealKeyOf(game);
  const isDealing = justDealt === key && finished !== key && !prefersReducedMotion();

  useLayoutEffect(() => {
    const board = boardRef.current;

    if (!isDealing || !board) {
      return;
    }

    performanceRecorder.record('action', `deal ${key}`);
    const current = dealCards(board, preloadCards(deck), () => setFinished(key));
    deal.current = current;

    return () => {
      current.cancel();
      deal.current = undefined;
    };
    // The deal is laid out once, as it starts: the deck changing midway does not deal again.
  }, [isDealing, key]);

  const skipDeal = (event: SyntheticEvent) => {
    if (isDealing) {
      event.stopPropagation();
      event.preventDefault();
      deal.current?.finish();
    }
  };

  return { boardRef, isDealing, skipDeal };
}
