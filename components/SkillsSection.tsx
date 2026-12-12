"use client";
import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { useViewMode } from "@/lib/ViewMode";

export function SkillsSection() {
  const { detailed } = useViewMode();
  const { skills, languages } = useData();
  const t = useT();

  return (
    <section id="skills" className="page-width portfolio-section">
      <SectionHeader title={t.section.skillsTitle} />

      <dl className={detailed ? "grid gap-x-8 gap-y-6 sm:grid-cols-2" : "divide-y divide-border"}>
        {Object.entries(skills).map(([group, items]) => (
          <div
            key={group}
            className={detailed ? "" : "grid gap-1 py-4 first:pt-0 sm:grid-cols-[140px_1fr] sm:gap-6"}
          >
            <dt
              className={
                detailed ? "mb-1.5 font-serif text-xl" : "text-sm font-medium text-foreground-muted sm:pt-1"
              }
            >
              {group}
            </dt>
            <dd className="text-sm leading-relaxed text-foreground-dim sm:text-base">{items.join(", ")}</dd>
          </div>
        ))}
        <div className={detailed ? "" : "grid gap-1 pt-4 sm:grid-cols-[140px_1fr] sm:gap-6"}>
          <dt
            className={
              detailed ? "mb-1.5 font-serif text-xl" : "text-sm font-medium text-foreground-muted sm:pt-1"
            }
          >
            {t.education.languagesGroup}
          </dt>
          <dd className="text-sm leading-relaxed text-foreground-dim sm:text-base">
            {languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(" · ")}
          </dd>
        </div>
      </dl>
    </section>
  );
}
