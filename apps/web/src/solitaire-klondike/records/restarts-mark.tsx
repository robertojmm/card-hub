import { useTranslation } from 'react-i18next';

/** Marks a game that was started over, and how many times. Nothing for the rest. */
export function RestartsMark({ restarts }: { restarts: number }) {
  const { t } = useTranslation();

  if (restarts === 0) {
    return null;
  }

  const label = t('solitaireKlondike.restarts', { count: restarts });

  return (
    <span title={label} className="mr-1.5 font-normal text-cream/60 text-xs tabular-nums">
      <span aria-hidden>↻{restarts > 1 && `×${restarts}`}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
