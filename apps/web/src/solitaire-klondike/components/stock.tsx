import { useTranslation } from 'react-i18next';

import { CardBack } from '../../playing-cards/card-image';
import type { Game } from '../types';
import { Slot } from './slot';

interface StockProps {
  game: Game;
  draw: () => void;
  recycle: () => void;
}

export function Stock({ game, draw, recycle }: StockProps) {
  const { t } = useTranslation();
  const isEmpty = game.stockCount === 0;

  return (
    <button
      type="button"
      data-stock
      className="cursor-pointer touch-manipulation select-none disabled:cursor-default"
      aria-label={
        isEmpty
          ? t('solitaireKlondike.recycle')
          : t('solitaireKlondike.draw', { count: game.stockCount })
      }
      disabled={isEmpty && game.waste.length === 0}
      onClick={isEmpty ? recycle : draw}
    >
      {isEmpty ? <Slot>{game.waste.length > 0 && '↻'}</Slot> : <CardBack />}
    </button>
  );
}
