import { useEffect, useRef, useState } from 'react';

interface Change {
  id: number;
  points: number;
}

let nextChangeId = 0;

/** The score of the game, showing how many points each move earned or cost. */
export function Score({ gameId, score }: { gameId: string; score: number }) {
  const [changes, setChanges] = useState<Change[]>([]);
  const previous = useRef({ gameId, score });

  useEffect(() => {
    const { gameId: previousGameId, score: previousScore } = previous.current;
    previous.current = { gameId, score };

    // A new game starts from its own score: that is not a change.
    if (gameId === previousGameId && score !== previousScore) {
      setChanges(current => [...current, { id: nextChangeId++, points: score - previousScore }]);
    }
  }, [gameId, score]);

  const last = changes.at(-1);

  return (
    <span className="relative inline-block">
      <strong
        key={last?.id}
        className={`inline-block tabular-nums ${score < 0 ? 'text-red-300' : 'text-gold'} ${last ? 'score-pop' : ''}`}
      >
        {score}
      </strong>
      {changes.map(({ id, points }) => (
        <span
          key={id}
          aria-hidden="true"
          className={`score-change pointer-events-none absolute top-0 left-full ml-1 font-semibold text-sm ${points > 0 ? 'text-green-300' : 'text-red-300'}`}
          onAnimationEnd={() => setChanges(current => current.filter(change => change.id !== id))}
        >
          {points > 0 ? `+${points}` : `−${-points}`}
        </span>
      ))}
    </span>
  );
}
