"use client";

import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { SectionHeader } from "./SectionHeader";

export function EducationSection() {
  const { education } = useData();
  const t = useT();
  return (
    <section id="education" className="page-width portfolio-section">
      <SectionHeader title={t.section.educationTitle} />
      <div>
        <h3 className="text-xl font-medium tracking-tight">{education[0].institution}</h3>
        <ul className="mt-3 space-y-3 text-foreground-dim">
          {education.map((e) => (
            <li key={e.degree}>
              {e.degree}
              {e.progress < 1 && <span> · {t.education.inProgress}</span>}
              {e.note && <p className="mt-1 text-sm text-foreground-muted">{e.note}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
