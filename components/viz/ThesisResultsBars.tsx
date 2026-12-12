"use client";

import { useData, type ThesisResultId } from "@/lib/data";
import { useLanguage } from "@/lib/Language";

export function ThesisResultsBars({ highlightId }: { highlightId: ThesisResultId | null }) {
  const { thesis } = useData();
  const es = useLanguage().lang === "es";
  const format = new Intl.NumberFormat(es ? "es-CL" : "en-US", { minimumFractionDigits: 2 });
  const scores = thesis.stats.macroF1;

  return (
    <figure className="rounded border border-border-strong bg-surface p-4 sm:p-6">
      <figcaption>
        <h4 className="text-base font-medium">{es ? "Resultados de la tesis" : "Thesis results"}</h4>
        <p className="mt-2 text-sm leading-relaxed text-foreground-dim">
          {es ? "Con ponderación suave, el macro-F1 pasó de " : "With soft weighting, macro-F1 rose from "}
          {format.format(scores.smote)} % {es ? "a" : "to"}{" "}
          <strong className="text-accent-warm">{format.format(scores.ours)} %</strong>.
        </p>
        <p className="mt-5 text-[13px] text-foreground-dim">
          {es ? "Cambio frente a SMOTE en puntos porcentuales" : "Change vs. SMOTE in percentage points"}
        </p>
      </figcaption>
      <ul className="mt-2">
        {thesis.results.map((result) => {
          const selected = highlightId === result.id;
          // A common scale from -0.5 to +2.5 percentage points.
          const width = (Math.abs(result.delta) / 3) * 100;
          return (
            <li
              key={result.id}
              aria-current={selected || undefined}
              className="relative rounded-sm py-2.5 transition-colors aria-current:bg-accent-warm/10 aria-current:ring-4 aria-current:ring-accent-warm/10"
            >
              <div className="flex justify-between gap-2 text-sm">
                <span>{result.method}</span>
                <span className="font-mono tabular-nums">
                  {result.delta > 0 ? "+" : ""}
                  {format.format(result.delta)}
                </span>
              </div>
              <div className="relative mt-1.5 h-2 rounded-sm bg-border" aria-hidden>
                <span className="absolute -inset-y-1 left-1/6 w-px bg-foreground-muted" />
                <span
                  className={`absolute h-full rounded-sm ${result.isOurs ? "bg-accent-warm" : "bg-foreground-muted"}`}
                  style={{ width: `${width}%`, left: `${100 / 6 - (result.delta < 0 ? width : 0)}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div aria-hidden className="relative mt-1 h-5 text-xs tabular-nums text-foreground-muted">
        {[0, 1, 2].map((n) => (
          <span key={n} className="absolute -translate-x-1/2" style={{ left: `${((n + 0.5) / 3) * 100}%` }}>
            {n ? `+${n}` : "0"}
          </span>
        ))}
      </div>
      <p className="mt-3 text-[13px] leading-relaxed text-foreground-dim">
        {es
          ? "El macro-F1 da la misma importancia a cada clase. Un valor mayor indica una mejor clasificación."
          : "Macro-F1 gives each class equal weight. A higher score means better classification."}
      </p>
    </figure>
  );
}
