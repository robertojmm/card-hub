import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { AccountMenu } from '../auth/account-menu';
import { LanguagePicker } from '../i18n/language-picker';
import { preloadCards } from '../playing-cards/card-image';
import { Board } from './components/board';
import { Dialog } from './components/dialog';
import { DrawCountPicker } from './components/draw-count-picker';
import { Toast } from './components/toast';
import type { DrawCount } from './types';
import { useGame } from './use-game';

export default function SolitaireKlondike() {
  const { t } = useTranslation();
  const {
    game,
    isGuest,
    isLoading,
    hasFailedToLoad,
    reload,
    isBusy,
    error,
    start,
    draw,
    recycle,
    move,
  } = useGame();
  const [isChoosingNewGame, setIsChoosingNewGame] = useState(false);
  const [deadEndSeenIn, setDeadEndSeenIn] = useState<string>();

  useEffect(preloadCards, []);

  const startAnother = (drawCount: DrawCount) => {
    setIsChoosingNewGame(false);
    start(drawCount);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <title>{`${t('catalog.games.solitaireKlondike.name')} · Card Hub`}</title>

      {isLoading && <p className="m-auto">{t('solitaireKlondike.loading')}</p>}

      {hasFailedToLoad && (
        <div className="m-auto flex flex-col items-center gap-4 p-4 text-center">
          <p>{t('solitaireKlondike.failedToLoad')}</p>
          <button
            type="button"
            className="cursor-pointer rounded-full bg-gold px-5 py-2 font-semibold text-felt-dark"
            onClick={reload}
          >
            {t('common.retry')}
          </button>
          <Link to="/" className="underline underline-offset-4">
            {t('common.allGames')}
          </Link>
        </div>
      )}

      {game === null && (
        <main className="m-auto flex flex-col items-center gap-6 p-4 text-center">
          <div className="absolute top-3 right-3 flex items-center gap-3">
            <AccountMenu />
            <LanguagePicker />
          </div>
          <h1 className="font-display text-5xl sm:text-6xl">
            {t('catalog.games.solitaireKlondike.name')}
          </h1>
          <p className="text-cream/80">
            {t(isGuest ? 'solitaireKlondike.intro' : 'solitaireKlondike.introSignedIn')}
          </p>
          <DrawCountPicker isDisabled={isBusy} onPick={start} />
          <Link to="/" className="text-cream/80 underline underline-offset-4 hover:text-cream">
            {t('common.allGames')}
          </Link>
        </main>
      )}

      {game && (
        <>
          <header className="flex items-center justify-between gap-4 px-3 py-3 sm:px-6">
            <Link to="/" className="font-display text-xl hover:text-gold sm:text-2xl">
              <span aria-hidden="true">←</span> Card Hub
            </Link>
            <p>
              <span className="text-cream/70">{t('solitaireKlondike.score')}</span>{' '}
              <strong className="text-gold tabular-nums">{game.score}</strong>
            </p>
            <div className="flex items-center gap-2">
              <AccountMenu className="max-sm:hidden" />
              <LanguagePicker className="max-sm:hidden" />
              <button
                type="button"
                className="cursor-pointer rounded-full border border-cream/40 px-4 py-1.5 text-sm hover:bg-cream/10"
                onClick={() => setIsChoosingNewGame(true)}
              >
                {t('solitaireKlondike.newGame')}
              </button>
            </div>
          </header>

          <Board game={game} isBusy={isBusy} draw={draw} recycle={recycle} move={move} />

          <Dialog isOpen={isChoosingNewGame} onClose={() => setIsChoosingNewGame(false)}>
            <h2 className="font-display text-3xl">{t('solitaireKlondike.newGame')}</h2>
            <p>{t('solitaireKlondike.newGameWarning')}</p>
            <DrawCountPicker isDisabled={isBusy} onPick={startAnother} />
          </Dialog>

          <Dialog
            isOpen={game.isDeadEnd && deadEndSeenIn !== game.id}
            onClose={() => setDeadEndSeenIn(game.id)}
          >
            <h2 className="font-display text-3xl">{t('solitaireKlondike.deadEnd')}</h2>
            <p>{t('solitaireKlondike.deadEndDetail')}</p>
            <DrawCountPicker isDisabled={isBusy} onPick={startAnother} />
          </Dialog>

          <Dialog isOpen={game.status === 'won'}>
            <h2 className="font-display text-4xl">{t('solitaireKlondike.won')}</h2>
            <p>
              <Trans
                i18nKey="solitaireKlondike.wonDetail"
                values={{ score: game.score }}
                components={{ strong: <strong /> }}
              />
            </p>
            <DrawCountPicker isDisabled={isBusy} onPick={start} />
          </Dialog>
        </>
      )}

      <Toast
        key={error?.id}
        message={error ? t(`solitaireKlondike.errors.${error.reason}`) : undefined}
      />
    </div>
  );
}
