"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/Language";
import { useT } from "@/lib/i18n";
import type { ChatMsg } from "./useAgent";

export function Activity({ turn }: { turn?: ChatMsg }) {
  const t = useT();
  const es = useLanguage().lang === "es";
  const traces = turn?.traces ?? [];
  const tools = traces.filter((e) => e.kind === "tool");
  const calls = traces.filter((e) => e.kind === "llm").length;
  const labels: Record<string, string> = es
    ? {
        guard: "Entrada",
        llm: "Modelo",
        tool: "Consulta",
        result: "Resultado",
        usage: "Tokens",
        error: "Interrupción",
      }
    : {
        guard: "Input",
        llm: "Model",
        tool: "Lookup",
        result: "Result",
        usage: "Tokens",
        error: "Interruption",
      };
  return (
    <div className="guide-body p-4 text-sm">
      {!turn ? (
        <>
          <p className="mb-4 text-foreground-dim">{t.agent.traceEmpty}</p>
          <h3 className="font-serif text-xl">{t.agent.toolsTitle}</h3>
          {t.agent.toolsList.map((tool) => (
            <div key={tool.name} className="py-2 border-b border-border">
              <code className="text-xs text-accent-warm">{tool.name}</code>
              <p className="text-xs text-foreground-dim">{tool.desc}</p>
            </div>
          ))}
        </>
      ) : (
        <>
          <h3 className="font-serif text-xl">{es ? "Actividad de la consulta" : "Request activity"}</h3>
          <p className="mt-2 text-xs text-foreground-dim">
            {turn.model ?? (es ? "Sin modelo generativo" : "No generative model")} ·{" "}
            {turn.elapsed != null ? (turn.elapsed === 0 ? "<1 ms" : `${turn.elapsed} ms`) : "…"}
          </p>
          <div className="my-4 flex flex-wrap gap-x-4 gap-y-2 border-y border-border py-3 text-xs">
            <span>
              {es ? "Modelo" : "Model"} · {calls}
            </span>
            <span>
              {es ? "Herramientas" : "Tools"} · {tools.length}
            </span>
            <span>
              {t.agent.sourcesLabel} ·{" "}
              {turn.sources?.length ??
                new Set(turn.report?.rows.flatMap((r) => (r.citation ? [r.citation.page] : []))).size}
            </span>
          </div>
          {turn.mode === "library" && !turn.report && (
            <p className="mb-3 text-sm">
              {es
                ? "Caso escrito a partir del portafolio. El diagrama es ilustrativo."
                : "Case written from the portfolio. The diagram is illustrative."}
            </p>
          )}
          <ol>
            {traces.map((ev, i) => (
              <li key={i} className="relative ml-1 border-l border-border-strong pl-4 pb-3 last:border-0">
                <span className="absolute -left-1 top-1 size-2 rounded-full bg-sun" aria-hidden />
                <div className="flex justify-between gap-2 text-xs">
                  <strong>{labels[ev.kind] ?? ev.kind}</strong>
                  <span className="text-foreground-muted tabular-nums">{ev.t} ms</span>
                </div>
                <code className="text-xs">{ev.label}</code>
                {ev.detail && <p className="text-xs text-foreground-muted">{ev.detail}</p>}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}

type Snapshot = {
  date: string;
  model: string;
  commit?: string;
  passed: number;
  total: number;
  cases: { id: string; pass: boolean; category: string; checks?: { name: string; pass: boolean }[] }[];
};
export function Evaluations() {
  const [snapshot, set] = useState<Snapshot | null | false>(null);
  const { lang } = useLanguage();
  const t = useT();
  useEffect(() => {
    const controller = new AbortController();
    fetch("/evals.json", { signal: controller.signal })
      .then((r) => r.json())
      .then((data) => set(Array.isArray(data?.cases) ? data : false))
      .catch(() => {
        if (!controller.signal.aborted) set(false);
      });
    return () => controller.abort();
  }, []);
  return (
    <div className="guide-body p-4 text-sm">
      {snapshot ? (
        <>
          <h3 className="font-serif text-xl">{lang === "es" ? "Pruebas publicadas" : "Published checks"}</h3>
          <p className="mt-1 text-xs text-foreground-muted">
            {snapshot.date.slice(0, 10)} · {snapshot.model} · {snapshot.commit}
          </p>
          <p className="my-3 leading-relaxed">
            {snapshot.passed}/{snapshot.total} {t.agent.evalsIntro}
          </p>
          {snapshot.cases.map((item) => (
            <details key={item.id} className="border-t border-border py-2 text-xs">
              <summary className="cursor-pointer py-1">
                <span className="text-accent-warm">{item.pass ? "✓" : "✗"}</span> {item.id}
              </summary>
              <ul className="mt-1 space-y-1 pl-4 text-foreground-dim">
                {item.checks?.map((check, i) => (
                  <li key={i}>
                    {check.pass ? "✓" : "✗"} {check.name}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </>
      ) : snapshot === false ? (
        t.agent.evalsEmpty
      ) : (
        "…"
      )}
    </div>
  );
}
