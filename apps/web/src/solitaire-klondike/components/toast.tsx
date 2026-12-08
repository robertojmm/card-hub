import { useEffect, useState } from 'react';

const DURATION = 3_000;

export function Toast({ message }: { message?: string }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsVisible(false), DURATION);

    return () => clearTimeout(timeout);
  }, []);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
    >
      {message && isVisible && (
        <p className="rounded-full bg-black/80 px-5 py-2.5 text-cream shadow-lg">{message}</p>
      )}
    </div>
  );
}
