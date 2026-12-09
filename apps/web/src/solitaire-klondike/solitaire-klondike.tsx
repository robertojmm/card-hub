import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { preloadCards } from '../playing-cards/card-image';
import { Board } from './components/board';
import { Dialog } from './components/dialog';
import { DrawCountPicker } from './components/draw-count-picker';
import { Toast } from './components/toast';
import type { DrawCount } from './types';
import { useGame } from './use-game';

export default function SolitaireKlondike() {
  const { game, isLoading, hasFailedToLoad, reload, isBusy, error, start, draw, recycle, move } =
    useGame();
  const [isChoosingNewGame, setIsChoosingNewGame] = useState(false);
  const [deadEndSeenIn, setDeadEndSeenIn] = useState<string>();

  useEffect(preloadCards, []);

  const startAnother = (drawCount: DrawCount) => {
    setIsChoosingNewGame(false);
    start(drawCount);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <title>Solitario Klondike · Card Hub</title>

      {isLoading && <p className="m-auto">Cargando…</p>}

      {hasFailedToLoad && (
        <div className="m-auto flex flex-col items-center gap-4 p-4 text-center">
          <p>No se ha podido cargar la partida.</p>
          <button
            type="button"
            className="cursor-pointer rounded-full bg-gold px-5 py-2 font-semibold text-felt-dark"
            onClick={reload}
          >
            Reintentar
          </button>
          <Link to="/" className="underline underline-offset-4">
            Ver todos los juegos
          </Link>
        </div>
      )}

      {game === null && (
        <main className="m-auto flex flex-col items-center gap-6 p-4 text-center">
          <h1 className="font-display text-5xl sm:text-6xl">Solitario Klondike</h1>
          <p className="text-cream/80">Juega sin registrarte. ¿Cuántas cartas quieres robar?</p>
          <DrawCountPicker isDisabled={isBusy} onPick={start} />
          <Link to="/" className="text-cream/80 underline underline-offset-4 hover:text-cream">
            Ver todos los juegos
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
              <span className="text-cream/70">Puntos</span>{' '}
              <strong className="text-gold tabular-nums">{game.score}</strong>
            </p>
            <button
              type="button"
              className="cursor-pointer rounded-full border border-cream/40 px-4 py-1.5 text-sm hover:bg-cream/10"
              onClick={() => setIsChoosingNewGame(true)}
            >
              Nueva partida
            </button>
          </header>

          <Board game={game} isBusy={isBusy} draw={draw} recycle={recycle} move={move} />

          <Dialog isOpen={isChoosingNewGame} onClose={() => setIsChoosingNewGame(false)}>
            <h2 className="font-display text-3xl">Nueva partida</h2>
            <p>Abandonarás la que tienes en curso. ¿Cuántas cartas quieres robar?</p>
            <DrawCountPicker isDisabled={isBusy} onPick={startAnother} />
          </Dialog>

          <Dialog
            isOpen={game.isDeadEnd && deadEndSeenIn !== game.id}
            onClose={() => setDeadEndSeenIn(game.id)}
          >
            <h2 className="font-display text-3xl">No quedan jugadas</h2>
            <p>Esta partida ya no se puede ganar. ¿Empiezas otra?</p>
            <DrawCountPicker isDisabled={isBusy} onPick={startAnother} />
          </Dialog>

          <Dialog isOpen={game.status === 'won'}>
            <h2 className="font-display text-4xl">¡Has ganado!</h2>
            <p>
              Has conseguido <strong>{game.score}</strong> puntos. ¿Otra?
            </p>
            <DrawCountPicker isDisabled={isBusy} onPick={start} />
          </Dialog>
        </>
      )}

      <Toast key={error?.id} message={error?.message} />
    </div>
  );
}
