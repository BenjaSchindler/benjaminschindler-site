"use client";

import { useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { useViewMode } from "@/lib/ViewMode";
import { ViewModeToggle } from "./ViewModeToggle";
import { LanguageToggle } from "./LanguageToggle";

export function Navigation() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { profile } = useData();
  const { detailed } = useViewMode();
  const t = useT();
  const links = [
    { href: "#research", label: t.nav.research },
    { href: "#experience", label: t.nav.experience },
    { href: "#projects", label: t.nav.projects },
    ...(detailed ? [{ href: "#practice", label: t.nav.practice }] : []),
    { href: "#education", label: t.nav.education },
    { href: "#skills", label: t.nav.skills },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <nav
      className="sticky top-0 z-40 border-b border-border bg-background"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="page-width flex h-16 items-center gap-3 sm:h-[76px] sm:gap-5">
        <a
          href="#top"
          aria-label={profile.name}
          onClick={() => setOpen(false)}
          className="mr-auto font-serif text-[32px] leading-none tracking-[-0.07em]"
        >
          BS<span className="text-sun">.</span>
        </a>
        <div className="mr-auto hidden items-center gap-3 whitespace-nowrap text-sm text-foreground-dim min-[1120px]:flex min-[1220px]:gap-5">
          {links.map(({ href, label }) => (
            <a key={href} href={href} className="py-3 transition-colors hover:text-accent-warm">
              {label}
            </a>
          ))}
        </div>
        <div className="hidden sm:block"><ViewModeToggle /></div>
        <LanguageToggle />
        <a
          href={t.resumeHref}
          aria-label={t.nav.downloadResume}
          download="Benjamin_Schindler_CV.pdf"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-accent-warm"
        >
          <Download aria-hidden className="size-4" /> CV
        </a>
        <button
          ref={menuButton}
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          aria-expanded={open}
          aria-controls="navigation-links"
          onClick={() => setOpen(!open)}
          className="-mr-2 grid size-11 place-items-center min-[1120px]:hidden"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <div
        id="navigation-links"
        hidden={!open}
        className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-auto border-y border-border bg-background shadow-sm min-[1120px]:hidden"
      >
        <div className="page-width flex flex-col py-3">
          {links.map(({ href, label }) => (
            <a key={href} href={href} onClick={() => setOpen(false)} className="py-2.5 hover:text-accent-warm">
              {label}
            </a>
          ))}
          <div className="border-t border-border pt-2 sm:hidden"><ViewModeToggle /></div>
        </div>
      </div>
    </nav>
  );
}
