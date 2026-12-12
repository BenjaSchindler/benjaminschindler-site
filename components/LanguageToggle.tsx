"use client";

import { useLanguage } from "@/lib/Language";
import { useT } from "@/lib/i18n";

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  const t = useT();

  return (
    <div className="flex items-center text-[13px]">
      {(["en", "es"] as const).map((code) => (
        <button
          key={code}
          type="button"
          aria-label={code === "en" ? t.language.english : t.language.spanish}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className="min-h-11 min-w-8 text-foreground-muted uppercase hover:text-foreground aria-pressed:font-bold aria-pressed:text-foreground aria-pressed:underline decoration-accent-warm decoration-2 underline-offset-[6px]"
        >
          {code}
        </button>
      ))}
    </div>
  );
}
