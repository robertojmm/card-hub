import { useTranslation } from 'react-i18next';

import { AccountMenu } from '../auth/account-menu';
import { LanguagePicker } from '../i18n/language-picker';
import { OptionsLink } from '../options/options-link';
import { CardImage } from '../playing-cards/card-image';
import { CATALOG, HERO_CARDS } from './catalog';
import { CardFan } from './components/card-fan';
import { ComingSoonTile } from './components/coming-soon-tile';
import type { FanEntrance } from './components/fan-entrances';
import { GameTile } from './components/game-tile';
import { useGames } from './use-games';

const REPOSITORY_URL = 'https://github.com/robertojmm/card-hub';

/** Each visit, one of them at random. */
const HERO_ENTRANCES: FanEntrance[] = ['open-and-flip', 'magician', 'ace-shines'];

export function Home() {
  const { t } = useTranslation();
  const { data: games = [], isPending, isError, refetch } = useGames();

  return (
    <div className="suit-pattern relative min-h-dvh overflow-x-clip lg:grid lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-8 lg:px-8 xl:px-16">
      <title>Card Hub</title>

      <div className="absolute top-3 right-3 flex items-center gap-3">
        <AccountMenu />
        <LanguagePicker />
        <OptionsLink />
      </div>

      <header className="flex flex-col items-center px-4 pt-14 pb-12 text-center lg:px-0 lg:py-8">
        <CardFan className="card-fan-hero" entrances={HERO_ENTRANCES}>
          {HERO_CARDS.map(card => (
            <CardImage key={card.id} card={card} format="vector" />
          ))}
        </CardFan>
        <h1 className="mt-12 font-display text-6xl tracking-tight sm:text-8xl lg:text-7xl xl:text-8xl">
          Card <span className="text-gold">Hub</span>
        </h1>
        <p className="mt-4 text-lg text-cream/80">{t('home.tagline')}</p>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-8 lg:px-0 lg:py-8">
        <h2 className="mb-6 font-display text-3xl">{t('home.pickGame')}</h2>

        {isError ? (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-cream/15 p-10 text-center">
            <p>{t('home.gamesFailedToLoad')}</p>
            <button
              type="button"
              className="cursor-pointer rounded-full bg-gold px-5 py-2 font-semibold text-felt-dark"
              onClick={() => refetch()}
            >
              {t('common.retry')}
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

      <footer className="absolute right-3 bottom-2 flex gap-2 text-cream/40 text-xs">
        <span className="tabular-nums">v{__APP_VERSION__}</span>
        <span aria-hidden="true">·</span>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          className="hover:text-cream hover:underline"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}
