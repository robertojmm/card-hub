import { playSound } from '../../sound/sound-effects';
import { atStock, flightFromStock, offsetFromStock } from './flight';

/** The cards squaring up on the stock, as after a shuffle. */
const SHUFFLE_MS = 450;
/** Between one card and the next. */
const STAGGER_MS = 45;
const FLIGHT_MS = 300;
const TURNING_FLIGHT_MS = 460;
/** Images not ready by then are not waited for any longer. */
const MAX_WAIT_MS = 1500;

export interface Deal {
  /** Puts every card in its place at once. */
  finish(): void;
  /** Takes every animation away, as when the board goes. */
  cancel(): void;
}

/**
 * Deals the cards of the columns from the stock, row by row as in real life: the last card of
 * each column turns over on its way. Until `ready` settles, they wait piled on the stock.
 * Expects the face up cards dealt to be TurningCards, so that they have a back to show.
 */
export function dealCards(board: HTMLElement, ready: Promise<void>, onDone: () => void): Deal {
  const columns = [...board.querySelectorAll<HTMLElement>('[data-drop-id^="column-"]')].map(
    column => [
      ...column.querySelectorAll<HTMLElement>(':scope > [data-face-down], :scope > [data-card-id]'),
    ],
  );
  const order: { element: HTMLElement; turns: boolean }[] = [];

  for (let row = 0; row < columns.length; row++) {
    for (const cards of columns) {
      const card = cards[row];

      if (card) {
        const turning = card.querySelector<HTMLElement>('.turn-over');
        order.push({ element: turning ?? card, turns: turning !== null });
      }
    }
  }

  const sounds: number[] = [];
  const animations = order.map(({ element, turns }, index) => {
    const flight = { turns };
    const offset = offsetFromStock(element);
    const start = SHUFFLE_MS + index * STAGGER_MS;
    const flightMs = turns ? TURNING_FLIGHT_MS : FLIGHT_MS;
    const total = start + flightMs;
    // Each card a little askew at first, as cards just shuffled.
    const askew = ((index * 37) % 11) - 5;
    const [, halfway, landed] = flightFromStock(offset, flight);

    sounds.push(start + flightMs * 0.85);

    return element.animate(
      [
        { transform: atStock(offset, flight, askew) },
        { transform: atStock(offset, flight, -askew / 2), offset: (SHUFFLE_MS * 0.5) / total },
        { transform: atStock(offset, flight), offset: SHUFFLE_MS / total },
        { transform: atStock(offset, flight), offset: start / total },
        { ...halfway, offset: (start + flightMs / 2) / total },
        landed,
      ],
      { duration: total, easing: 'ease-in-out', fill: 'backwards' },
    );
  });

  const timeouts: number[] = [];
  let isOver = false;
  const end = () => {
    if (!isOver) {
      isOver = true;
      timeouts.forEach(clearTimeout);
      onDone();
    }
  };

  // Paused, with the cards piled on the stock, until their images are ready.
  for (const animation of animations) {
    animation.pause();
  }

  const wait = new Promise(resolve => setTimeout(resolve, MAX_WAIT_MS));
  void Promise.race([ready, wait]).then(() => {
    if (isOver) {
      return;
    }

    for (const animation of animations) {
      animation.play();
    }
    for (const at of sounds) {
      timeouts.push(window.setTimeout(() => playSound('deal'), at));
    }
    Promise.all(animations.map(animation => animation.finished)).then(end, () => {});
  });

  return {
    finish() {
      for (const animation of animations) {
        animation.finish();
      }
      end();
    },
    cancel() {
      isOver = true;
      timeouts.forEach(clearTimeout);
      for (const animation of animations) {
        animation.cancel();
      }
    },
  };
}
