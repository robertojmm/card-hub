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
    <div
      ref={setNodeRef}
      className={`rounded-md ${isOver ? 'outline-2 outline-offset-2 outline-gold' : ''} ${className}`}
    >
      {children}
    </div>
  );
}
