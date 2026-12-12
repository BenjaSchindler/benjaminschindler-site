"use client";

import { createContext, useContext, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { usePreference } from "./usePreference";

type ViewModeContextValue = {
  detailed: boolean;
  toggle: () => void;
  hydrated: boolean;
};

const ViewModeContext = createContext<ViewModeContextValue | null>(null);

export function ViewModeProvider({ children }: { children: ReactNode }) {
  const [mode, save, hydrated] = usePreference<"detailed" | "concise">(
    "cv-view-mode", "concise", (saved) => saved === "detailed" ? "detailed" : "concise",
  );
  const detailed = mode === "detailed";

  function toggle() {
    const apply = () => save(detailed ? "concise" : "detailed");
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(() => flushSync(apply));
    } else {
      apply();
    }
  }

  return (
    <ViewModeContext.Provider value={{ detailed, toggle, hydrated }}>
      {children}
    </ViewModeContext.Provider>
  );
}

export function useViewMode() {
  const ctx = useContext(ViewModeContext);
  if (!ctx) throw new Error("useViewMode must be used within ViewModeProvider");
  return ctx;
}
