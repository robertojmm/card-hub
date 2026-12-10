import { useEffect, useLayoutEffect, useRef } from 'react';

import { type CardDeck, cardUrl } from '../../playing-cards/card-decks';
import type { Game } from '../types';
import { GRAVITY, leap } from './leap';

/** Between one card leaping and the next. */
const STAGGER = 60;
const SPARKS = 7;
const SPARK_MS = 800;

interface CelebrationProps {
  game: Game;
  deck: CardDeck;
  onDone: () => void;
}

/**
 * The game is won: the cards leap off the foundations one by one, kings first, spinning out of
 * sight, and each one leaves golden sparks behind. A touch or a key ends it at once.
 */
export function Celebration({ game, deck, onDone }: CelebrationProps) {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const animations = useRef<Animation[]>([]);

  // Before the first paint, so that the foundations never show empty, nor their cards twice.
  useLayoutEffect(() => {
    const layer = ref.current;

    if (!layer) {
      return;
    }

    const piles = game.foundations.flatMap(({ suit, cards }) => {
      const pile = document.querySelector<HTMLElement>(`[data-drop-id="foundation-${suit}"]`);
      return pile ? [{ pile, cards, place: pile.getBoundingClientRect() }] : [];
    });
    const height = window.innerHeight;
    const width = window.innerWidth;
    let order = 0;
    const leaps: Animation[] = [];
    const sparks: Animation[] = [];

    // The cards of the foundations stand in for them, as they leave one after another.
    for (const { pile } of piles) {
      pile.style.visibility = 'hidden';
    }

    for (let fromTop = 0; fromTop < 13; fromTop++) {
      for (const { cards, place } of piles) {
        const card = cards[cards.length - 1 - fromTop];
        if (!card) {
          continue;
        }

        const delay = order * STAGGER;
        order++;

        const image = document.createElement('img');
        image.src = cardUrl(deck, card.rank, card.suit);
        image.alt = '';
        image.className = 'celebration-card';
        Object.assign(image.style, {
          left: `${place.left}px`,
          top: `${place.top}px`,
          width: `${place.width}px`,
          height: `${place.height}px`,
          // The next to leave on top.
          zIndex: String(100 - fromTop),
        });
        layer.append(image);

        // Mostly towards the middle of the screen, and never much higher than the top of it.
        const towardsMiddle = place.left + place.width / 2 < width / 2 ? 1 : -1;
        const rise = 20 + Math.random() * (place.top + 40);
        const { keyframes, duration } = leap({
          speed: {
            x: towardsMiddle * (200 + Math.random() * 500) * (Math.random() < 0.2 ? -1 : 1),
            y: -Math.sqrt(2 * GRAVITY * rise),
          },
          spin: (Math.random() < 0.5 ? -1 : 1) * (200 + Math.random() * 400),
          fall: height - place.top + place.height,
        });
        leaps.push(image.animate(keyframes, { duration, delay, fill: 'both' }));

        for (let index = 0; index < SPARKS; index++) {
          const spark = document.createElement('div');
          spark.className = 'celebration-spark';
          Object.assign(spark.style, {
            left: `${place.left + place.width / 2}px`,
            top: `${place.top + place.height * 0.3}px`,
          });
          layer.append(spark);

          const angle = (Math.PI * 2 * (index + Math.random() * 0.6)) / SPARKS;
          const distance = place.width * (0.6 + Math.random() * 0.7);
          const x = Math.cos(angle) * distance;
          const y = Math.sin(angle) * distance;
          sparks.push(
            spark.animate(
              [
                { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                {
                  transform: `translate(calc(${x}px - 50%), calc(${y}px - 50%)) scale(0.2)`,
                  opacity: 0,
                },
              ],
              { duration: SPARK_MS, delay, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
            ),
          );
        }
      }
    }

    animations.current = [...leaps, ...sparks];
    let isOver = false;
    Promise.all(leaps.map(animation => animation.finished)).then(
      () => {
        if (!isOver) {
          done.current();
        }
      },
      () => {},
    );

    return () => {
      isOver = true;
      for (const animation of animations.current) {
        animation.cancel();
      }
      layer.replaceChildren();
      for (const { pile } of piles) {
        pile.style.visibility = '';
      }
    };
    // Played once, as the game is won.
  }, []);

  // A key ends it, as a touch does.
  useEffect(() => {
    const end = () => done.current();
    window.addEventListener('keydown', end);
    return () => window.removeEventListener('keydown', end);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fixed inset-0 z-40 cursor-pointer overflow-hidden"
      onClick={() => done.current()}
    />
  );
}
