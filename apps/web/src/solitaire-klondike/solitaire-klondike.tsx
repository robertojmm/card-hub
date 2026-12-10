import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import { AccountMenu } from '../auth/account-menu';
import { PerformanceOverlay } from '../debug/performance-overlay';
import { PerformanceRecorderControl } from '../debug/performance-recorder-control';
import { LanguagePicker } from '../i18n/language-picker';
import { OptionsLink } from '../options/options-link';
import { useCardDeck } from '../playing-cards/card-decks';
import { preloadCards } from '../playing-cards/card-image';
import { Board } from './components/board';
import { prefersReducedMotion } from './components/card-animations';
import { Celebration } from './components/celebration';
import { Dialog } from './components/dialog';
import { DrawCountPicker } from './components/draw-count-picker';
import { FinishButton } from './components/finish-button';
import { GameClock } from './components/game-clock';
import { HintButton } from './components/hint-button';
import { Score } from './components/score';
import { Toast } from './components/toast';
import { UndoButton } from './components/undo-button';
import type { DrawCount } from './types';
import { dealKeyOf, useGame } from './use-game';

export default function SolitaireKlondike() {
  const { t } = useTranslation();
  const {
    game,
    isGuest,
    isLoading,
    hasFailedToLoad,
    reload,
    isBusy,
    justDealt,
    justWon,
    error,
    start,
    abandon,
    restart,
    finish,
    undo,
    draw,
    recycle,
    move,
  } = useGame();
  const [isChoosingNewGame, setIsChoosingNewGame] = useState(false);
  const [isAbandoning, setIsAbandoning] = useState(false);
  const [deadEndSeenIn, setDeadEndSeenIn] = useState<string>();
  const [celebrated, setCelebrated] = useState<string>();

  const deck = useCardDeck();
  // Starting over deals again: the score starts afresh, and a new dead end shows its dialog.
  const dealKey = game ? dealKeyOf(game) : '';
  // Until the celebration is over, the dialog of the victory waits.
  const isCelebrating = justWon === dealKey && celebrated !== dealKey && !prefersReducedMotion();

  useEffect(() => {
    void preloadCards(deck);
  }, [deck]);

  const startAnother = (drawCount: DrawCount) => {
    setIsChoosingNewGame(false);
    start(drawCount);
  };

  const confirmAbandon = () => {
    setIsAbandoning(false);
    abandon();
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <title>{`${t('catalog.games.solitaireKlondike.name')} · Card Hub`}</title>

      {isLoading && <p className="m-auto">{t('solitaireKlondike.loading')}</p>}

      <PerformanceRecorderControl />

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
            <OptionsLink />
          </div>
          <h1 className="font-display text-5xl sm:text-6xl">
            {t('catalog.games.solitaireKlondike.name')}
          </h1>
          <p className="text-cream/80">
            {t(isGuest ? 'solitaireKlondike.intro' : 'solitaireKlondike.introSignedIn')}
          </p>
          <DrawCountPicker isDisabled={isBusy} onPick={start} />
          <Link
            to="/solitaire-klondike/leaderboard"
            className="text-gold underline underline-offset-4"
          >
            {t('solitaireKlondike.seeLeaderboard')}
          </Link>
          <Link to="/" className="text-cream/80 underline underline-offset-4 hover:text-cream">
            {t('common.allGames')}
          </Link>
        </main>
      )}

      {game && (
        <>
          <header className="flex items-center justify-between gap-1.5 px-2 py-3 sm:gap-4 sm:px-6">
            <Link to="/" className="font-display text-xl hover:text-gold sm:text-2xl">
              <span aria-hidden="true">←</span> <span className="max-sm:sr-only">Card Hub</span>
            </Link>
            <p className="flex items-baseline gap-2 whitespace-nowrap sm:gap-6">
              <span>
                <span className="text-cream/70">{t('solitaireKlondike.score')}</span>{' '}
                <Score gameId={dealKey} score={game.score} />
                {game.undos > 0 && (
                  <span
                    title={t('solitaireKlondike.undos', { count: game.undos })}
                    className="ml-2 text-cream/70 text-sm tabular-nums"
                  >
                    <span aria-hidden="true">↶ {game.undos}</span>
                    <span className="sr-only">
                      {t('solitaireKlondike.undos', { count: game.undos })}
                    </span>
                  </span>
                )}
              </span>
              <span>
                <span className="text-cream/70 max-sm:sr-only">{t('solitaireKlondike.time')}</span>{' '}
                <GameClock startedAt={game.startedAt} finishedAt={game.finishedAt} />
              </span>
            </p>
            <div className="flex items-center sm:gap-2">
              <AccountMenu className="max-sm:hidden" />
              <LanguagePicker className="max-sm:hidden" />
              {/* On phones, the options also hold the account and the language. */}
              <OptionsLink />
              <button
                type="button"
                className="cursor-pointer whitespace-nowrap rounded-full px-2 py-1.5 text-cream/80 text-sm hover:text-cream sm:px-3"
                onClick={() => setIsAbandoning(true)}
                title={t('solitaireKlondike.abandon')}
              >
                {/* On phones, a white flag: the words do not fit. */}
                <svg
                  viewBox="0 0 24 24"
                  className="size-5 sm:hidden"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                  <path d="M4 22v-7" />
                </svg>
                <span className="max-sm:sr-only">{t('solitaireKlondike.abandon')}</span>
              </button>
              <button
                type="button"
                className="cursor-pointer whitespace-nowrap rounded-full border border-cream/40 px-2.5 py-1.5 text-sm hover:bg-cream/10 sm:px-4"
                onClick={() => setIsChoosingNewGame(true)}
              >
                {t('solitaireKlondike.newGame')}
              </button>
            </div>
          </header>

          <PerformanceOverlay id="board">
            <Board
              game={game}
              isBusy={isBusy}
              justDealt={justDealt}
              deck={deck}
              draw={draw}
              recycle={recycle}
              move={move}
            />
          </PerformanceOverlay>

          {/* In a corner, out of the crowded header. */}
          {game.status === 'in-progress' && (
            <div className="fixed right-4 bottom-4 z-40 flex items-center gap-2">
              <UndoButton canUndo={game.canUndo} isBusy={isBusy} onUndo={undo} />
              {game.canFinish ? (
                <FinishButton isBusy={isBusy} onFinish={finish} />
              ) : (
                <HintButton game={game} isBusy={isBusy} />
              )}
            </div>
          )}

          <Dialog isOpen={isChoosingNewGame} onClose={() => setIsChoosingNewGame(false)}>
            <h2 className="font-display text-3xl">{t('solitaireKlondike.newGame')}</h2>
            <p>{t('solitaireKlondike.newGameWarning')}</p>
            <DrawCountPicker isDisabled={isBusy} onPick={startAnother} />
          </Dialog>

          <Dialog
            isOpen={game.isDeadEnd && deadEndSeenIn !== dealKey}
            onClose={() => setDeadEndSeenIn(dealKey)}
          >
            <h2 className="font-display text-3xl">{t('solitaireKlondike.deadEnd')}</h2>
            <p>{t('solitaireKlondike.deadEndDetail')}</p>
            <DrawCountPicker isDisabled={isBusy} onPick={startAnother} />
            {game.canRestart && (
              <div className="flex flex-col items-center gap-1">
                <button
                  type="button"
                  disabled={isBusy}
                  className="cursor-pointer rounded-full border-2 border-felt-dark px-6 py-2.5 font-semibold text-felt-dark hover:bg-felt-dark/10 disabled:opacity-60"
                  onClick={restart}
                >
                  ↻ {t('solitaireKlondike.restart')}
                </button>
                <p className="text-felt-dark/70 text-sm">{t('solitaireKlondike.restartDetail')}</p>
              </div>
            )}
            <button type="button" className="cursor-pointer underline" onClick={confirmAbandon}>
              {t('solitaireKlondike.abandon')}
            </button>
          </Dialog>

          {isCelebrating && (
            <Celebration game={game} deck={deck} onDone={() => setCelebrated(dealKey)} />
          )}

          <Dialog isOpen={game.status === 'won' && !isCelebrating}>
            <h2 className="font-display text-4xl">{t('solitaireKlondike.won')}</h2>
            <p>
              <Trans
                i18nKey="solitaireKlondike.wonDetail"
                values={{ score: game.score }}
                components={{ strong: <strong /> }}
              />
            </p>
            <DrawCountPicker isDisabled={isBusy} onPick={start} />
            {!isGuest && (
              <Link to="/solitaire-klondike/leaderboard" className="underline">
                {t('solitaireKlondike.seeLeaderboard')}
              </Link>
            )}
          </Dialog>

          <Dialog isOpen={isAbandoning} onClose={() => setIsAbandoning(false)}>
            <h2 className="font-display text-3xl">{t('solitaireKlondike.abandonTitle')}</h2>
            <p>
              {t(
                isGuest
                  ? 'solitaireKlondike.abandonGuestWarning'
                  : 'solitaireKlondike.abandonWarning',
              )}
            </p>
            <button
              type="button"
              disabled={isBusy}
              className="cursor-pointer rounded-full bg-felt-dark px-6 py-3 font-semibold text-cream shadow hover:brightness-125 disabled:opacity-60"
              onClick={confirmAbandon}
            >
              {t('solitaireKlondike.abandon')}
            </button>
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
