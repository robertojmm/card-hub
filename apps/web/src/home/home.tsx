import { CardImage } from '../playing-cards/card-image';
import { CATALOG, HERO_CARDS } from './catalog';
import { CardFan } from './components/card-fan';
import { ComingSoonTile } from './components/coming-soon-tile';
import { GameTile } from './components/game-tile';
import { useGames } from './use-games';

export function Home() {
  const { data: games = [], isPending, isError, refetch } = useGames();

  return (
    <div className="suit-pattern min-h-dvh overflow-x-clip lg:grid lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-8 lg:px-8 xl:px-16">
      <title>Card Hub</title>

      <header className="flex flex-col items-center px-4 pt-14 pb-12 text-center lg:px-0 lg:py-8">
        <CardFan className="card-fan-hero">
          {HERO_CARDS.map(card => (
            <CardImage key={card.id} card={card} />
          ))}
        </CardFan>
        <h1 className="mt-12 font-display text-6xl tracking-tight sm:text-8xl lg:text-7xl xl:text-8xl">
          Card <span className="text-gold">Hub</span>
        </h1>
        <p className="mt-4 text-lg text-cream/80">
          Juegos de cartas clásicos, gratis y sin registro.
        </p>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-8 lg:px-0 lg:py-8">
        <h2 className="mb-6 font-display text-3xl">Elige tu juego</h2>

        {isError ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-cream/15 p-10 text-center">
            <p>No se han podido cargar los juegos.</p>
            <button
              type="button"
              className="cursor-pointer rounded-full bg-gold px-5 py-2 font-semibold text-felt-dark"
              onClick={() => refetch()}
            >
              Reintentar
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2" aria-busy={isPending}>
            {isPending && <div className="h-110 animate-pulse rounded-3xl bg-cream/10" />}
            {games.map(({ id }) => {
              const entry = CATALOG[id];

              return entry && <GameTile key={id} {...entry} />;
            })}
            <ComingSoonTile />
          </div>
        )}
      </main>
    </div>
  );
}
