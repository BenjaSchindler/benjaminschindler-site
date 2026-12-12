"use client";
import { useData, type PracticeArea } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { useViewMode } from "@/lib/ViewMode";
import dynamic from "next/dynamic";
import { useLanguage } from "@/lib/Language";
import { DiagramDisclosure } from "./DiagramDisclosure";

const DIAGRAMS = {
  harness: {
    Diagram: dynamic(() => import("./viz/PracticeDiagrams").then((m) => m.HarnessDiagram)),
    es: "Cómo se deriva una solicitud",
    en: "How a request gets routed",
  },
  prompts: {
    Diagram: dynamic(() => import("./viz/PracticeDiagrams").then((m) => m.PromptDiffDiagram)),
    es: "Cómo se asigna un prompt en una prueba A/B",
    en: "How an A/B test assigns a prompt",
  },
  retrieval: {
    Diagram: dynamic(() => import("./viz/PracticeDiagrams").then((m) => m.RetrievalDiagram)),
    es: "Qué documentos puede consultar el agente",
    en: "Which documents the agent can access",
  },
  evals: {
    Diagram: dynamic(() => import("./viz/PracticeDiagrams").then((m) => m.EvalGateDiagram)),
    es: "Cómo se comparan las respuestas de A y B",
    en: "How responses from A and B compare",
  },
} satisfies Record<PracticeArea["id"], { Diagram: React.ComponentType; es: string; en: string }>;

// Technical view only — the concise résumé keeps its shorter section list.
export function PracticeSection() {
  const { lang } = useLanguage();
  const { detailed } = useViewMode();
  const { practice } = useData();
  const t = useT();

  if (!detailed) return null;

  return (
    <section id="practice" className="page-width portfolio-section">
      <SectionHeader title={t.section.practiceTitle} />

      <div className="technical-grid">
        {practice.map((p) => {
          const { Diagram, [lang]: label } = DIAGRAMS[p.id];
          return (
            <article key={p.id}>
              <p className="mb-2 text-xs font-medium tracking-wide text-[var(--accent-warm)]">{p.project}</p>
              <h3 className="text-lg font-semibold text-[var(--foreground)]">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--foreground-dim)]">{p.definition}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-[var(--foreground-dim)] leading-relaxed">
                {p.evidence.map((e, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 size-1 rounded-full bg-sun shrink-0" />
                    <span>{e}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2">
                <DiagramDisclosure label={label}>
                  <Diagram />
                </DiagramDisclosure>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
