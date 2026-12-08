import { Link } from 'react-router';

import { CardImage } from '../../playing-cards/card-image';
import type { CATALOG } from '../catalog';
import { CardFan } from './card-fan';

type GameTileProps = NonNullable<(typeof CATALOG)[string]>;

export function GameTile({ path, name, description, tags, cards }: GameTileProps) {
  return (
    <Link
      to={path}
      className="group flex flex-col overflow-hidden rounded-3xl border border-cream/15 bg-cream/5 shadow-xl transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
    >
      <div className="flex h-56 items-end justify-center overflow-hidden bg-linear-to-b from-felt to-felt-dark">
        <CardFan className="translate-y-8 transition-transform duration-500 group-hover:translate-y-4">
          {cards.map(card => (
            <CardImage key={card.id} card={card} />
          ))}
        </CardFan>
      </div>

      <div className="flex grow flex-col gap-3 p-6">
        <h3 className="font-display text-2xl">{name}</h3>
        <p className="text-cream/75">{description}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          {tags.map(tag => (
            <span
              key={tag}
              className="rounded-full border border-cream/20 px-3 py-1 text-xs text-cream/75"
            >
              {tag}
            </span>
          ))}
          <span className="ml-auto rounded-full bg-gold px-5 py-2 font-semibold text-felt-dark transition group-hover:brightness-110">
            Jugar
          </span>
        </div>
      </div>
    </Link>
  );
}
