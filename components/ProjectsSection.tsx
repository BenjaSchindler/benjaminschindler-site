"use client";
import { useData } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { SectionHeader } from "./SectionHeader";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/Language";
import { BrandHeading } from "./BrandHeading";
import { DiagramDisclosure } from "./DiagramDisclosure";
import { useViewMode } from "@/lib/ViewMode";

const VehicleScene = dynamic(() => import("./viz/ProjectScenes").then((m) => m.VehicleScene));
const WellbeingScene = dynamic(() => import("./viz/ProjectScenes").then((m) => m.WellbeingScene));

export function ProjectsSection() {
  const es = useLanguage().lang === "es";
  const { detailed } = useViewMode();
  const { projects } = useData();
  const t = useT();

  return (
    <section id="projects" className="page-width portfolio-section">
      <SectionHeader title={t.section.projectsTitle} />

      {detailed ? (
        <div className="technical-grid">
          {projects.map((p) => (
            <article key={p.name} id={`project-${p.name.toLowerCase()}`} data-agent-target>
              <BrandHeading name={p.name} />
              <p className="mt-1 text-sm text-[var(--foreground-dim)]">{p.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--foreground-dim)]">{p.description}</p>

              <ul className="mt-3 space-y-1.5 text-sm text-[var(--foreground-dim)] leading-relaxed">
                {p.highlights.map((h, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 size-1 rounded-full bg-sun shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <ul className="ink-list mt-4">
                {p.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <div className="mt-2">
                {p.name === "MiAutoCheck" ? (
                  <DiagramDisclosure
                    label={
                      es ? "Cómo se tasa un auto a partir de fotos" : "How photos inform a car valuation"
                    }
                  >
                    <VehicleScene />
                  </DiagramDisclosure>
                ) : p.name === "EPE" ? (
                  <DiagramDisclosure
                    label={es ? "Cómo se procesa un mensaje en EPE" : "How EPE processes a message"}
                  >
                    <WellbeingScene />
                  </DiagramDisclosure>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border)]">
          {projects.map((p) => (
            <li
              key={p.name}
              id={`project-${p.name.toLowerCase()}`}
              data-agent-target
              className="py-6 first:pt-0 last:pb-0"
            >
              <BrandHeading name={p.name} />
              <p className="mt-2 max-w-[72ch] leading-relaxed text-foreground-dim">{p.description}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
