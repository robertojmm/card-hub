import type { ReactNode } from 'react';

/** The place of a pile, visible when it is empty. */
export function Slot({ children }: { children?: ReactNode }) {
  return (
    <div className="flex h-(--card-height) w-(--card-width) items-center justify-center rounded-[5%/3.6%] border-2 border-cream/25 text-[length:calc(var(--card-width)*0.5)] text-cream/25">
      {children}
    </div>
  );
}
