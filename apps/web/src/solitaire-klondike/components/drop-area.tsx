import { useDroppable } from '@dnd-kit/core';
import type { ReactNode } from 'react';

import type { MoveTarget } from '../types';

interface DropAreaProps {
  id: string;
  to: MoveTarget;
  className?: string;
  children: ReactNode;
}

export function DropArea({ id, to, className = '', children }: DropAreaProps) {
  const { setNodeRef, isOver } = useDroppable({ id, data: { to } });

  return (
    <div ref={setNodeRef} data-drop-id={id} className={`relative ${className}`}>
      {children}
      {/*
       * The highlight lies in a layer of its own, and only its opacity changes. Drawing it in
       * the area itself made the browser paint the cards below again, each time it came or went:
       * the frame rate fell to a fraction while dragging over the board.
       */}
      <div
        aria-hidden="true"
        data-highlight
        className={`pointer-events-none absolute -inset-1 rounded-lg border-2 border-gold will-change-[opacity] ${isOver ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}
