"use client";

import { ArrowUp } from "lucide-react";
import { useData } from "@/lib/data";
import { useLanguage } from "@/lib/Language";

export function Footer() {
  const { profile } = useData();
  const { lang } = useLanguage();
  return (
    <footer className="page-width flex flex-wrap items-center justify-between gap-x-4 border-t border-border py-5 pr-12 text-sm text-foreground-muted">
      <span>© {new Date().getFullYear()} {profile.name}</span>
      <a href="#top" className="text-link">
        {lang === "es" ? "Volver arriba" : "Back to top"} <ArrowUp aria-hidden className="size-4" />
      </a>
    </footer>
  );
}
