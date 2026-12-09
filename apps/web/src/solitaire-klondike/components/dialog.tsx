import { type ReactNode, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

interface DialogProps {
  isOpen: boolean;
  /** Without it, the dialog cannot be dismissed. */
  onClose?: () => void;
  children: ReactNode;
}

export function Dialog({ isOpen, onClose, children }: DialogProps) {
  const { t } = useTranslation();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) {
      ref.current?.showModal();
    } else {
      ref.current?.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      className="dialog m-auto max-w-md rounded-2xl bg-cream p-8 text-felt-dark shadow-2xl backdrop:bg-black/60"
      onCancel={event => {
        event.preventDefault();
        onClose?.();
      }}
    >
      <div className="flex flex-col items-center gap-5 text-center">
        {children}
        {onClose && (
          <button type="button" className="cursor-pointer underline" onClick={onClose}>
            {t('common.keepPlaying')}
          </button>
        )}
      </div>
    </dialog>
  );
}
