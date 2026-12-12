"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

type Props = {
  label: string;
  children: ReactNode;
  id?: string;
};

export function DiagramDisclosure({ label, children, id }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <details
      id={id}
      data-agent-target={id ? true : undefined}
      className="group/diagram min-w-0"
      onToggle={(event) => {
        // Nested disclosures (e.g. the generated SQL) have their own state.
        if (event.target === event.currentTarget) setOpen(event.currentTarget.open);
      }}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 py-2 text-sm font-medium hover:text-accent-warm group-open/diagram:text-accent-warm [&::-webkit-details-marker]:hidden">
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 text-accent-warm -rotate-90 transition-transform group-open/diagram:rotate-0"
        />
        {label}
      </summary>
      {/* Unmount on close so the next visit starts at the first step. */}
      {open && <div className="mt-2 min-w-0">{children}</div>}
    </details>
  );
}
