import { useTranslation } from 'react-i18next';

import type { DrawCount } from '../types';

const OPTIONS = [
  { drawCount: 1, labelKey: 'solitaireKlondike.drawOne' },
  { drawCount: 3, labelKey: 'solitaireKlondike.drawThree' },
] as const satisfies { drawCount: DrawCount; labelKey: string }[];

interface DrawCountPickerProps {
  isDisabled: boolean;
  onPick: (drawCount: DrawCount) => void;
}

export function DrawCountPicker({ isDisabled, onPick }: DrawCountPickerProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap justify-center gap-3">
      {OPTIONS.map(({ drawCount, labelKey }) => (
        <button
          key={drawCount}
          type="button"
          disabled={isDisabled}
          className="cursor-pointer rounded-full bg-gold px-6 py-3 font-semibold text-felt-dark shadow hover:brightness-110 disabled:opacity-60"
          onClick={() => onPick(drawCount)}
        >
          {t(labelKey)}
        </button>
      ))}
    </div>
  );
}
