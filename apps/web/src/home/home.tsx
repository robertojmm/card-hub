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

      <footer className="absolute right-4 bottom-3 flex items-center gap-2.5 text-cream/50 text-sm">
        <span className="tabular-nums">v{__APP_VERSION__}</span>
        <span aria-hidden="true">·</span>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 hover:text-cream hover:underline"
        >
          <GitHubMark />
          GitHub
        </a>
      </footer>
    </div>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
