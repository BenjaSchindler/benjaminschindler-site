"use client";
import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { ExperienceCard } from "./ExperienceCard";

export function ExperienceTimeline() {
  const { experience } = useData();
  const t = useT();

  return (
    <section id="experience" className="page-width portfolio-section">
      <SectionHeader title={t.section.experienceTitle} />

      <ol className="divide-y divide-border min-w-0">
        {experience.map((exp) => (
          <li key={exp.company} className="py-7 first:pt-0 last:pb-0">
            <ExperienceCard exp={exp} />
          </li>
        ))}
      </ol>
    </section>
  );
}
