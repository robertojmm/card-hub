import { useSyncExternalStore } from 'react';

/**
 * A setting of the player, kept in this browser, shared by every component that uses it, and in step
 * across tabs.
 */
export function createStoredSetting<Value extends string | boolean>(
  key: string,
  defaultValue: Value,
  isValid: (stored: string) => boolean,
) {
  const listeners = new Set<() => void>();
  let current = typeof window === 'undefined' ? defaultValue : read();

  function read(): Value {
    let stored: string | null = null;

    try {
      stored = localStorage.getItem(key);
    } catch {
      // Private browsing may forbid it.
    }

    if (stored === null || !isValid(stored)) {
      return defaultValue;
    }

    return (typeof defaultValue === 'boolean' ? stored === 'true' : stored) as Value;
  }

  function notify() {
    for (const listener of listeners) {
      listener();
    }
  }

  function subscribe(listener: () => void): () => void {
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) {
        current = read();
        listener();
      }
    };

    listeners.add(listener);
    window.addEventListener('storage', onStorage);

    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  return {
    get: () => current,
    set(value: Value) {
      try {
        localStorage.setItem(key, String(value));
      } catch {
        // Then it lasts until the page is closed.
      }
      current = value;
      notify();
    },
    use: () =>
      useSyncExternalStore(
        subscribe,
        () => current,
        () => defaultValue,
      ),
  };
}
