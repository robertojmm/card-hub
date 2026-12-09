import { type ComponentProps, useId } from 'react';

interface TextFieldProps extends ComponentProps<'input'> {
  label: string;
  hint?: string;
}

export function TextField({ label, hint, ...input }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold text-sm">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? hintId : undefined}
        className="rounded-xl border border-cream/25 bg-felt-dark/70 px-4 py-2.5 text-cream outline-gold focus:border-gold focus:outline-2"
        required
        {...input}
      />
      {hint && (
        <p id={hintId} className="text-cream/60 text-xs">
          {hint}
        </p>
      )}
    </div>
  );
}
