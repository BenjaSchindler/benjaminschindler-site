"use client";

import { useViewMode } from "@/lib/ViewMode";
import { useT } from "@/lib/i18n";

export function ViewModeToggle() {
  const { detailed, toggle } = useViewMode();
  const t = useT();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={detailed}
      onClick={toggle}
      className="inline-flex min-h-11 items-center gap-2 text-[13px] font-medium text-foreground-dim hover:text-foreground"
    >
      {t.viewMode.technical}
      <span aria-hidden className={`flex h-[18px] w-8 items-center rounded-full p-[3px] ${detailed ? "bg-accent-warm" : "bg-foreground-muted"}`}>
        <span className={`size-3 rounded-full bg-white transition-transform ${detailed ? "translate-x-3.5" : ""}`} />
      </span>
    </button>
  );
}
