import { useTranslation } from 'react-i18next';

/** Where the hint was: once nothing is left to find out, it sends every card up. */
export function FinishButton({ isBusy, onFinish }: { isBusy: boolean; onFinish: () => void }) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      disabled={isBusy}
      title={t('solitaireKlondike.finishDetail')}
      className="finish-button fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-2 rounded-full bg-gold px-5 py-3 font-semibold text-felt-dark shadow-lg hover:brightness-110 disabled:cursor-default disabled:opacity-50"
      onClick={onFinish}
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
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
      {t('solitaireKlondike.finish')}
    </button>
  );
}
