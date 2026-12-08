import type { DrawCount } from '../types';

const OPTIONS: { drawCount: DrawCount; label: string }[] = [
  { drawCount: 1, label: 'Una carta' },
  { drawCount: 3, label: 'Tres cartas' },
];

interface DrawCountPickerProps {
  isDisabled: boolean;
  onPick: (drawCount: DrawCount) => void;
}

export function DrawCountPicker({ isDisabled, onPick }: DrawCountPickerProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {OPTIONS.map(({ drawCount, label }) => (
        <button
          key={drawCount}
          type="button"
          disabled={isDisabled}
          className="cursor-pointer rounded-full bg-gold px-6 py-3 font-semibold text-felt-dark shadow hover:brightness-110 disabled:opacity-60"
          onClick={() => onPick(drawCount)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
