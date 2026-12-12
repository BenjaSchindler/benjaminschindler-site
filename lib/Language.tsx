"use client";

import { createContext, useContext, useLayoutEffect, type ReactNode } from "react";
import type { Lang } from "./cvData";
import { usePreference } from "./usePreference";

export type { Lang };

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = usePreference<Lang>("cv-lang", "en", (saved) => {
    if (saved === "es" || saved === "en") return saved;
    return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
  });

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
