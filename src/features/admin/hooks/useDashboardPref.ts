import { useCallback, useSyncExternalStore } from "react";

/**
 * A small preference saved in this browser (sidebar collapsed, light/dark theme).
 * Read through useSyncExternalStore so every part of the dashboard sees the same value.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = () => listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function read(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useDashboardPref<T extends string>(key: string, fallback: T, allowed: readonly T[]) {
  const stored = useSyncExternalStore(
    subscribe,
    () => read(key),
    () => null,
  );
  const value = stored !== null && (allowed as readonly string[]).includes(stored) ? (stored as T) : fallback;

  const set = useCallback(
    (next: T) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Private browsing: the choice lasts until reload.
      }
      listeners.forEach((l) => l());
    },
    [key],
  );

  return [value, set] as const;
}
