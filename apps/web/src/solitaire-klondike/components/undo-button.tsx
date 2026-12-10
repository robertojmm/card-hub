import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/** Takes back the last move, also with Ctrl+Z or ⌘Z. */
export function UndoButton({
  canUndo,
  isBusy,
  onUndo,
}: {
  canUndo: boolean;
  isBusy: boolean;
  onUndo: () => void;
}) {
  const { t } = useTranslation();
  const isDisabled = !canUndo || isBusy;

  useEffect(() => {
    if (isDisabled) {
      return;
    }

    const undoOnShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        onUndo();
      }
    };

    window.addEventListener('keydown', undoOnShortcut);
    return () => window.removeEventListener('keydown', undoOnShortcut);
  }, [isDisabled, onUndo]);

  return (
    <button
      type="button"
      disabled={isDisabled}
      title={t('solitaireKlondike.undoDetail')}
      className="flex cursor-pointer items-center gap-2 rounded-full border border-cream/40 bg-felt-dark/80 px-4 py-3 font-semibold text-cream shadow-lg hover:bg-felt-dark disabled:cursor-default disabled:opacity-50"
      onClick={onUndo}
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
        <path d="M9 14 4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
      </svg>
      <span className="max-sm:sr-only">{t('solitaireKlondike.undo')}</span>
    </button>
  );
}
