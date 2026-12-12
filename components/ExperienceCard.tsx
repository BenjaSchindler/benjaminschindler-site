"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "@/lib/Language";
import { COMPANY_TARGET, type Doctor911Tab } from "@/lib/agent/targets";
import { BrandHeading } from "./BrandHeading";
import { DiagramDisclosure } from "./DiagramDisclosure";
import dynamic from "next/dynamic";
import type { Experience } from "@/lib/data";
import { useViewMode } from "@/lib/ViewMode";
import { useT } from "@/lib/i18n";

const ForecastingChart = dynamic(() => import("./viz/ForecastingChart").then((m) => m.ForecastingChart), {
  ssr: false,
  loading: () => <VizSkeleton labelKey="loadingForecast" />,
});
const AgentGraph = dynamic(() => import("./viz/AgentGraph").then((m) => m.AgentGraph), {
  ssr: false,
  loading: () => <VizSkeleton labelKey="loadingAgentGraph" />,
});
const NL2SQLPipeline = dynamic(() => import("./viz/NL2SQLPipeline").then((m) => m.NL2SQLPipeline), {
  ssr: false,
  loading: () => <VizSkeleton labelKey="loadingPipeline" />,
});

function VizSkeleton({
  labelKey,
}: {
  labelKey: "loadingForecast" | "loadingAgentGraph" | "loadingPipeline";
}) {
  const t = useT();
  return (
    <div className="min-h-24 rounded border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-xs text-[var(--foreground-muted)]">
      {t.viz[labelKey]}
    </div>
  );
}

export function ExperienceCard({ exp }: { exp: Experience }) {
  const { detailed } = useViewMode();

  if (!detailed) {
    return <ExperienceCardConcise exp={exp} />;
  }

  return <ExperienceCardDetailed exp={exp} />;
}

function CompanyHeader({ exp }: { exp: Experience }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <BrandHeading name={exp.company} />
      <span className="text-[13px] text-foreground-muted sm:text-sm">{exp.period}</span>
    </div>
  );
}

function ExperienceCardConcise({ exp }: { exp: Experience }) {
  return (
    <article id={COMPANY_TARGET[exp.company]} data-agent-target>
      <CompanyHeader exp={exp} />
      {exp.roles.map((role) => (
        <p key={role.title} className="mt-1 text-sm font-medium text-foreground-dim">
          {role.title}
          {exp.roles.length > 1 && (
            <span className="font-normal text-foreground-muted"> · {role.period}</span>
          )}
        </p>
      ))}
      <p className="mt-3 max-w-[72ch] leading-relaxed text-foreground-dim">{exp.summary ?? exp.impact}</p>
      {exp.highlights && (
        <ul className="mt-2 max-w-[72ch] list-disc space-y-1 pl-5 leading-relaxed text-foreground-dim marker:text-accent-warm">
          {exp.highlights.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      )}
    </article>
  );
}

function ExperienceCardDetailed({ exp }: { exp: Experience }) {
  const t = useT();
  return (
    <article id={COMPANY_TARGET[exp.company]} data-agent-target className="min-w-0">
      <div className="mb-5">
        <CompanyHeader exp={exp} />
        {exp.impact && (
          <p className="mt-3 flex gap-2.5 text-[13px] sm:text-sm leading-relaxed text-[var(--foreground)] border-l-2 border-[var(--accent-warm)] pl-3">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-warm)] shrink-0 pt-[3px]">
              {t.experienceCard.impact}
            </span>
            <span>{exp.impact}</span>
          </p>
        )}
        <ul className="ink-list mt-3">
          {exp.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </div>

      <div className={`grid min-w-0 gap-6 ${exp.roles.length > 1 ? "md:grid-cols-2" : ""}`}>
        {exp.roles.map((r) => (
          <div key={r.title} className={!r.bullets.length ? "md:col-span-full" : undefined}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h4 className="text-sm sm:text-base font-medium text-[var(--foreground)]">{r.title}</h4>
              {exp.roles.length > 1 && (
                <span className="font-mono text-[10px] sm:text-[11px] text-[var(--foreground-muted)]">
                  {r.period}
                </span>
              )}
            </div>
            {r.bullets.length > 0 && (
              <ul className="mt-2.5 space-y-1.5 text-[13px] sm:text-sm text-[var(--foreground-dim)] leading-relaxed">
                {r.bullets.map((b, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-2 size-1 rounded-full bg-sun shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {exp.viz && (
        <div className="mt-3">
          <ExperienceDiagram viz={exp.viz} />
        </div>
      )}
    </article>
  );
}

function ExperienceDiagram({ viz }: { viz: NonNullable<Experience["viz"]> }) {
  const es = useLanguage().lang === "es";
  if (viz === "agent-graph") return <Doctor911Disclosure />;
  if (viz === "forecasting") {
    return (
      <DiagramDisclosure
        label={es ? "Pronóstico de humedad del suelo a 14 días" : "14-day soil moisture forecast"}
      >
        <div className="max-w-3xl">
          <ForecastingChart />
        </div>
      </DiagramDisclosure>
    );
  }
  return (
    <DiagramDisclosure
      label={es ? "Cierre mensual y ejemplo de consulta SQL" : "Monthly close and a sample SQL query"}
    >
      <NL2SQLPipeline />
    </DiagramDisclosure>
  );
}

function Doctor911Disclosure() {
  const es = useLanguage().lang === "es";
  const [channel, setChannel] = useState<Doctor911Tab>("oneclinik");

  // Receive the requested tab even before the diagram bundle has loaded.
  useEffect(() => {
    const onFocus = (event: Event) => {
      const tab = (event as CustomEvent<{ tab?: Doctor911Tab }>).detail?.tab;
      if (tab) setChannel(tab);
    };
    window.addEventListener("agent:focus", onFocus);
    return () => window.removeEventListener("agent:focus", onFocus);
  }, []);

  return (
    <DiagramDisclosure
      id="doctor911-systems"
      label={es ? "Cómo funcionan los sistemas de Doctor911" : "How Doctor911’s systems work"}
    >
      <AgentGraph channel={channel} onChannelChange={setChannel} />
    </DiagramDisclosure>
  );
}
