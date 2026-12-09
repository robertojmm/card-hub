/*
 * Animations of the cards on the board, with the Web Animations API: they run on the elements
 * React already rendered, without rendering anything again.
 */

const SHAKE: Keyframe[] = [
  { transform: 'translateX(0)' },
  { transform: 'translateX(-6px)' },
  { transform: 'translateX(6px)' },
  { transform: 'translateX(-4px)' },
  { transform: 'translateX(3px)' },
  { transform: 'translateX(0)' },
];

/** The card was given somewhere it cannot go: it shakes, along with those on top of it. */
export function shake(cardIds: string[]): void {
  if (prefersReducedMotion()) {
    return;
  }

  for (const element of elementsOf(cardIds)) {
    element.animate(SHAKE, { duration: 320, easing: 'ease-out' });
  }
}

/** Sends dragged cards back from where they were dropped, and shakes them if they were refused. */
export function returnToPlace(
  cardIds: string[],
  from: { x: number; y: number },
  isRefused: boolean,
): void {
  if (prefersReducedMotion()) {
    return;
  }

  for (const element of elementsOf(cardIds)) {
    // Above the other cards on its way back.
    const animation = element.animate(
      [
        { transform: `translate(${from.x}px, ${from.y}px)`, zIndex: 50 },
        { transform: 'translate(0, 0)', zIndex: 50 },
      ],
      { duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
    );

    if (isRefused) {
      animation.finished.then(() => element.animate(SHAKE, { duration: 320, easing: 'ease-out' }));
    }
  }
}

function elementsOf(cardIds: string[]): HTMLElement[] {
  return cardIds.flatMap(
    id => document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(id)}"]`) ?? [],
  );
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
