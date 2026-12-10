/** Ways a fan of cards can come in, as the page loads. Each ends with the fan as CSS leaves it. */
export type FanEntrance = 'open-and-flip' | 'magician' | 'ace-shines' | 'solitaire-column';

/** Entrances that turn the cards over, and so need them to have a back. */
export const SHOWS_BACKS: ReadonlySet<FanEntrance> = new Set(['open-and-flip']);

interface CardEntrance {
  keyframes: Keyframe[];
  timing: KeyframeEffectOptions;
}

const PERSPECTIVE = 'perspective(800px)';

/**
 * How card `index` of `count` comes in, `spread` degrees apart from the next one. The cards turn
 * around a point below them, so rotating them opens the fan.
 */
export function cardEntrance(
  entrance: FanEntrance,
  index: number,
  count: number,
  spread: number,
): CardEntrance {
  const offset = index - (count - 1) / 2;
  const fanned = `rotate(${offset * spread}deg)`;

  switch (entrance) {
    // A pile face down opens into a fan, and the cards turn over one after another.
    case 'open-and-flip': {
      const total = 500 + count * 110 + 420;
      const flipAt = 500 + index * 110;
      const at = (ms: number) => ms / total;
      const flat = (rotate: string, turn: number, rest = 'translateY(0) scale(1)') =>
        `${PERSPECTIVE} ${rest} ${rotate} rotateY(${turn}deg)`;

      return {
        keyframes: [
          { transform: flat('rotate(0deg)', 180, 'translateY(1.5rem) scale(0.9)') },
          { transform: flat('rotate(0deg)', 180), offset: 0.12 },
          { transform: flat(fanned, 180), offset: at(450), easing: 'ease-in-out' },
          { transform: flat(fanned, 180), offset: at(flipAt) },
          {
            transform: flat(fanned, 90, 'translateY(-0.6rem) scale(1.06)'),
            offset: at(flipAt + 210),
          },
          { transform: flat(fanned, 0), offset: at(flipAt + 420) },
          { transform: flat(fanned, 0) },
        ],
        timing: { duration: total, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)' },
      };
    }

    // Together on the left, then spread to the right in one sweep, as by hand, going a little far.
    case 'magician': {
      const first = `rotate(${(-(count - 1) / 2) * spread}deg)`;

      return {
        keyframes: [
          { opacity: 0, transform: `translateY(1.5rem) ${first}` },
          {
            opacity: 1,
            transform: `translateY(0) ${first}`,
            offset: 0.3,
            easing: 'cubic-bezier(0.3, 1.45, 0.5, 1)',
          },
          { opacity: 1, transform: `translateY(0) ${fanned}` },
        ],
        timing: { duration: 1050, easing: 'ease-out' },
      };
    }

    // Laid one below another, as a column of the solitaire; then they gather and open.
    case 'solitaire-column': {
      const total = 260 + count * 130 + 490;
      const gatherAt = 260 + count * 130;
      const appearAt = index * 130;
      const step = (index - (count - 1) / 2) * 17;
      const laid = (rise: number) => `translateY(${step - rise}%) rotate(0deg)`;

      return {
        keyframes: [
          { opacity: 0, transform: laid(6) },
          { opacity: 0, transform: laid(6), offset: appearAt / total, easing: 'ease-out' },
          { opacity: 1, transform: laid(0), offset: (appearAt + 220) / total },
          {
            opacity: 1,
            transform: laid(0),
            offset: gatherAt / total,
            easing: 'cubic-bezier(0.3, 0.7, 0.3, 1.15)',
          },
          { opacity: 1, transform: `translateY(0) ${fanned}` },
        ],
        timing: { duration: total, easing: 'linear' },
      };
    }

    // Rising one after another; then the last one, on top, rises again shining.
    case 'ace-shines': {
      if (index === count - 1) {
        const dim = 'drop-shadow(0 0 0 rgb(227 185 91 / 0))';

        return {
          keyframes: [
            { opacity: 0, transform: 'translateY(4rem) rotate(0deg) scale(1)', filter: dim },
            { opacity: 1, transform: `${fanned} scale(1)`, filter: dim, offset: 0.42 },
            {
              opacity: 1,
              transform: `translateY(-1rem) ${fanned} scale(1.06)`,
              filter: 'drop-shadow(0 0 14px rgb(227 185 91 / 0.9))',
              offset: 0.62,
              easing: 'ease-in-out',
            },
            { opacity: 1, transform: `translateY(0) ${fanned} scale(1)`, filter: dim },
          ],
          timing: { duration: 1340, delay: index * 90, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
        };
      }

      return {
        keyframes: [
          { opacity: 0, transform: 'translateY(4rem) rotate(0deg)' },
          { opacity: 1, transform: fanned },
        ],
        timing: { duration: 600, delay: index * 90, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
      };
    }
  }
}
