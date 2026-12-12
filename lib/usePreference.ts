"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

/** Match the server's default until hydration, then use this browser's choice. */
export function usePreference<T extends string>(
  key: string,
  fallback: T,
  read: (saved: string | null) => T,
) {
  const hydrated = useSyncExternalStore(subscribe, client, server);
  const [choice, setChoice] = useState<T>(() => {
    if (typeof window === "undefined") return fallback;
    try {
      return read(localStorage.getItem(key));
    } catch {
      return read(null);
    }
  });

  const save = useCallback((value: T) => {
    setChoice(value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // The in-memory choice still works with browser storage disabled.
    }
  }, [key]);

  return [hydrated ? choice : fallback, save, hydrated] as const;
}
