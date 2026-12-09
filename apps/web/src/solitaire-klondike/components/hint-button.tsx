import { useTranslation } from 'react-i18next';

import { pointedOutBy } from '../hint';
import type { Game } from '../types';
import { pointOut } from './card-animations';

/** In a corner, out of the crowded header: shows a move worth making. */
export function HintButton({ game, isBusy }: { game: Game; isBusy: boolean }) {
  const { t } = useTranslation();
  const { hint } = game;

  return (
    <button
      type="button"
      disabled={!hint || isBusy}
      title={t('solitaireKlondike.hint')}
      className="fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-2 rounded-full bg-gold px-4 py-3 font-semibold text-felt-dark shadow-lg hover:brightness-110 disabled:cursor-default disabled:opacity-50"
      onClick={() => hint && pointOut(pointedOutBy(game, hint))}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18h6M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z" />
      </svg>
      <span className="max-sm:sr-only">{t('solitaireKlondike.hint')}</span>
    </button>
  );
}
