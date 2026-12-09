import { useEffect, useState } from 'react';

import { formatDuration } from '../format-duration';

interface GameClockProps {
  startedAt: string;
  finishedAt?: string;
}

/** How long the game has lasted. It stops when the game ends. */
export function GameClock({ startedAt, finishedAt }: GameClockProps) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    if (finishedAt) {
      return;
    }

    const interval = setInterval(() => setNow(Date.now()), 1000);

    return () => clearInterval(interval);
  }, [finishedAt]);

  const end = finishedAt ? Date.parse(finishedAt) : now;
  const seconds = Math.max(0, Math.floor((end - Date.parse(startedAt)) / 1000));

  return (
    <time dateTime={`PT${seconds}S`} className="tabular-nums">
      {formatDuration(seconds)}
    </time>
  );
}
