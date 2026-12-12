"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowUpRight, ClipboardList, Mail, Route, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/Language";
import { useT } from "@/lib/i18n";
import { CASE_IDS, cases, type CaseId } from "@/lib/agent/cases";
import { DiagramDisclosure } from "../DiagramDisclosure";

const Retrieval = dynamic(() => import("../viz/PracticeDiagrams").then((m) => m.RetrievalDiagram));
const Evaluation = dynamic(() => import("../viz/PracticeDiagrams").then((m) => m.EvalGateDiagram));
const Transfer = dynamic(() => import("../viz/TransferDiagram").then((m) => m.TransferDiagram));

export function CompassRose({ busy = false }: { busy?: boolean }) {
  return (
    <svg
      className="guide-compass"
      viewBox="-24 -24 48 48"
      width="30"
      height="30"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      <circle r="22" />
      <circle r="18" strokeWidth=".7" />
      {Array.from({ length: 32 }, (_, i) => (
        <path
          key={i}
          d={i % 4 ? "M0 -22v2" : "M0 -22v5"}
          transform={`rotate(${i * 11.25})`}
          strokeWidth={i % 4 ? ".7" : "1.4"}
        />
      ))}
      <path d="M-14 0H14M0 -14V14" strokeWidth=".6" />
      <g className={busy ? "guide-needle busy" : "guide-needle"}>
        <path d="M0 -17L4 0H-4Z" fill="var(--sun)" stroke="var(--sun)" />
        <path d="M0 17L4 0H-4Z" fill="currentColor" />
        <circle r="2.5" fill="var(--background)" />
      </g>
    </svg>
  );
}

type GuideProps = { ask: (question: string, topic?: CaseId) => void; match: () => void };
export function FieldGuide({ ask, match }: GuideProps) {
  const { lang } = useLanguage();
  const t = useT();
  const catalog = cases(lang);
  const es = lang === "es";
  return (
    <div className="guide-start">
      <div className="flex items-center justify-between gap-1 pb-3">
        <h3 className="font-serif text-[1.45rem] sm:text-[1.7rem] leading-[1.06] tracking-tight">
          {es ? "Casos de ingeniería" : "Engineering decisions"}
        </h3>
        <div className="guide-print" aria-hidden />
      </div>
      <div className="divide-y divide-border border-y border-border">
        {CASE_IDS.map((id) => (
          <button key={id} className="guide-row" onClick={() => ask(catalog[id].title, id)}>
            <span className="flex-1">
              <span className="block text-[11px] text-accent-warm">
                {id === "transfer" ? "arXiv · 2612.15723" : t.agent.targets[catalog[id].source]}
              </span>
              {catalog[id].title}
            </span>
            <ChevronRight className="size-4 text-foreground-muted" aria-hidden />
          </button>
        ))}
      </div>
      <button className="guide-row mt-2 font-medium" onClick={match}>
        <ClipboardList className="size-4 text-accent-warm" aria-hidden />
        {t.agent.matchButton}
        <ArrowUpRight className="ml-auto size-4" aria-hidden />
      </button>
      <div className="flex flex-wrap gap-x-5 text-[13px] text-foreground-dim">
        <button className="text-link" onClick={() => ask(t.agent.tourQuestion)}>
          <Route className="size-4" aria-hidden />
          {es ? "Recorrer el CV" : "Guided tour"}
        </button>
        <button className="text-link" onClick={() => ask(t.agent.emailQuestion)}>
          <Mail className="size-4" aria-hidden />
          {es ? "Escribirle" : "Draft email"}
        </button>
      </div>
    </div>
  );
}

export function CaseFigure({ topic }: { topic: CaseId }) {
  const es = useLanguage().lang === "es";
  const labels = {
    agents: es ? "Comparar las conexiones" : "Compare the connections",
    retrieval: es ? "Probar una consulta con permisos" : "Try a permission check",
    evaluation: es ? "Comparar las respuestas de A y B" : "Compare responses from A and B",
    transfer: es ? "Seguir un dato de un modelo a otro" : "Follow a fact between models",
  };
  const Scene = { agents: Connections, retrieval: Retrieval, evaluation: Evaluation, transfer: Transfer }[
    topic
  ];
  return (
    <DiagramDisclosure label={labels[topic]}>
      <Scene />
    </DiagramDisclosure>
  );
}

// A conceptual comparison. No internal systems, identifiers or topology are shown.
function Connections() {
  const [tool, setTool] = useState(false);
  const es = useLanguage().lang === "es";
  const agent = es ? "Agente" : "Agent";
  return (
    <div className="demo-surface">
      <div className="grid grid-cols-2 gap-2 p-3">
        {[false, true].map((value, i) => (
          <button
            key={i}
            className="demo-choice"
            aria-pressed={tool === value}
            onClick={() => setTool(value)}
          >
            {value ? (es ? "Usar herramienta" : "Use a tool") : es ? "Delegar tarea" : "Delegate task"}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 312 114" aria-hidden className="mx-auto w-full max-w-sm">
        <g stroke="currentColor" fill="none">
          <path d="M77 49H235" strokeDasharray="2 4" opacity=".6" />
          <path
            key={String(tool)}
            pathLength="1"
            className="guide-path"
            d="M77 49H235m-8-4 8 4-8 4"
            stroke="var(--sun)"
            strokeWidth="2"
          />
          {[51, 261].map((x, i) => (
            <g key={x} transform={`translate(${x},49)`}>
              <circle r="26" />
              <circle r="22" strokeDasharray="1 3" />
              {i && tool ? (
                <path d="M-12-10H12V10H-12ZM-12-5H12M-7 0L-3 3-7 6M0 6H6" />
              ) : (
                <>
                  <path d="M-10 8 0-11 10 8Z" />
                  <circle cy="-11" r="4" fill="var(--foreground)" />
                  <circle cx="-10" cy="8" r="4" fill="var(--background)" />
                  <circle cx="10" cy="8" r="4" fill="var(--sun)" stroke="var(--sun)" />
                </>
              )}
            </g>
          ))}
        </g>
        <g textAnchor="middle" fill="currentColor" fontSize="13">
          <text x="51" y="97">
            {agent} A
          </text>
          <text x="156" y="36" fontWeight="600" fill="var(--accent-warm)">
            {tool ? "MCP" : "A2A"}
          </text>
          <text x="261" y="97">
            {tool ? (es ? "Herramienta" : "Tool") : agent + " B"}
          </text>
        </g>
      </svg>
      <div className="demo-controls text-sm leading-relaxed" aria-live="polite">
        {tool
          ? es
            ? "El agente necesita ejecutar una función, por ejemplo consultar un documento. MCP le da acceso a esa herramienta."
            : "The agent needs to call a function, such as looking up a document. MCP gives it access to the tool."
          : es
            ? "Un agente encarga una tarea a otro. Con A2A pueden intercambiar el pedido y su resultado."
            : "One agent delegates a task to another. They use A2A to exchange the request and its result."}
        <p className="mt-2 text-xs text-foreground-muted">
          {es ? "Ejemplo conceptual · Sin datos internos" : "Conceptual example · No internal data"}
        </p>
      </div>
    </div>
  );
}
