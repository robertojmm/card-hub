import { CardBack } from '../../playing-cards/card-image';
import type { Game } from '../types';
import { Slot } from './slot';

interface StockProps {
  game: Game;
  draw: () => void;
  recycle: () => void;
}

export function Stock({ game, draw, recycle }: StockProps) {
  const isEmpty = game.stockCount === 0;

  return (
    <button
      type="button"
      className="cursor-pointer touch-manipulation select-none disabled:cursor-default"
      aria-label={
        isEmpty
          ? 'Devolver el descarte al mazo'
          : `Robar del mazo. Quedan ${game.stockCount} cartas`
      }
      disabled={isEmpty && game.waste.length === 0}
      onClick={isEmpty ? recycle : draw}
    >
      {isEmpty ? <Slot>{game.waste.length > 0 && '↻'}</Slot> : <CardBack />}
    </button>
  );
}
