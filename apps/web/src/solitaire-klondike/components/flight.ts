const PERSPECTIVE = 'perspective(60rem)';

/** How a card leaves the stock: only travelling, or turning over on the way too. */
interface Flight {
  /** From its back to its face. */
  turns: boolean;
}

/** Where the stock is, from the element's place, which is where the flight ends. */
export function offsetFromStock(element: HTMLElement): { x: number; y: number } {
  const stock = document.querySelector('[data-stock]')?.getBoundingClientRect();
  const place = element.getBoundingClientRect();

  return stock ? { x: stock.left - place.left, y: stock.top - place.top } : { x: 0, y: 0 };
}

/** On top of the stock, still: showing its back if it turns over later. */
export function atStock({ x, y }: { x: number; y: number }, { turns }: Flight, rotate = 0): string {
  return `${PERSPECTIVE} translate(${x}px, ${y}px) rotate(${rotate}deg) rotateY(${turns ? -180 : 0}deg)`;
}

/** From on top of the stock to its place, rising halfway, and turning over if it does. */
export function flightFromStock(offset: { x: number; y: number }, flight: Flight): Keyframe[] {
  const { x, y } = offset;

  return [
    { transform: atStock(offset, flight) },
    {
      transform: `${PERSPECTIVE} translate(${x / 2}px, ${y / 2 - 12}px) rotate(0deg) rotateY(${flight.turns ? -90 : 0}deg) scale(1.12)`,
      offset: 0.5,
    },
    { transform: `${PERSPECTIVE} translate(0, 0) rotate(0deg) rotateY(0deg) scale(1)` },
  ];
}
