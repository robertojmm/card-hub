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

/** How much bigger cards look while held, lifted off the table. Keep in step with styles.css. */
export const HELD_SCALE = 1.06;

/** Sends dragged cards back from where they were dropped, and shakes them if they were refused. */
export function returnToPlace(
  cardIds: string[],
  from: { x: number; y: number },
  isRefused: boolean,
  tilt = 0,
): void {
  if (prefersReducedMotion()) {
    return;
  }

  for (const element of elementsOf(cardIds)) {
    // Above the other cards on its way back.
    const animation = element.animate(
      [
        {
          transform: `translate(${from.x}px, ${from.y}px) rotate(${tilt}deg) scale(${HELD_SCALE})`,
          zIndex: 50,
        },
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', zIndex: 50 },
      ],
      { duration: 220, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
    );

    if (isRefused) {
      animation.finished.then(() => element.animate(SHAKE, { duration: 320, easing: 'ease-out' }));
    }
  }
}

/**
 * Points out a move: the cards to play hop, and the pile where they go lights up as when dragging
 * over it. Only transforms and opacity change, so the cards are not painted again.
 */
export function pointOut({
  cardIds,
  stock,
  target,
}: {
  cardIds?: string[];
  stock?: boolean;
  target?: string;
}): void {
  const hopping = [
    ...elementsOf(cardIds ?? []),
    ...(stock ? [document.querySelector<HTMLElement>('[data-stock]')].filter(isElement) : []),
  ];

  if (!prefersReducedMotion()) {
    for (const element of hopping) {
      element.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(-10%)', offset: 0.15 },
          { transform: 'translateY(0)', offset: 0.3 },
          { transform: 'translateY(-10%)', offset: 0.45 },
          { transform: 'translateY(0)', offset: 0.6 },
        ],
        { duration: 1200, easing: 'ease-in-out' },
      );
    }
  }

  const highlight = target
    ? document.querySelector<HTMLElement>(
        `[data-drop-id="${CSS.escape(target)}"] > [data-highlight]`,
      )
    : null;

  highlight?.animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
    { duration: 1600, easing: 'ease-in-out' },
  );
}

function isElement(element: HTMLElement | null): element is HTMLElement {
  return element !== null;
}

function elementsOf(cardIds: string[]): HTMLElement[] {
  return cardIds.flatMap(
    id => document.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(id)}"]`) ?? [],
  );
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
