"use client";
import { GithubIcon } from "./icons/Brands";
import dynamic from "next/dynamic";
import { ArrowUpRight, FileText } from "lucide-react";
import { useData, type Paper } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { SectionHeader } from "./SectionHeader";
import { useLanguage } from "@/lib/Language";
import { useViewMode } from "@/lib/ViewMode";
import { DiagramDisclosure } from "./DiagramDisclosure";

const TransferDiagram = dynamic(() => import("./viz/TransferDiagram").then((m) => m.TransferDiagram));

const ThesisScatter = dynamic(() => import("./viz/ThesisScatter").then((m) => m.ThesisScatter), {
  ssr: false,
  loading: () => <ScatterSkeleton />,
});

function ScatterSkeleton() {
  const t = useT();
  return (
    <div className="min-h-24 rounded border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-xs text-[var(--foreground-muted)]">
      {t.viz.loadingScatter}
    </div>
  );
}

export function ThesisSection() {
  const { detailed } = useViewMode();
  const { thesis, transferPaper } = useData();
  const t = useT();

  return (
    <section id="research" className="page-width portfolio-section">
      <SectionHeader title={t.nav.research} />
      <div className="min-w-0 divide-y divide-border">
        <Publication id="transfer-paper" paper={transferPaper} />
        <Publication id="thesis-paper" paper={thesis.paper} />
        <article id="thesis" data-agent-target className="pt-7">
          <p className="text-sm font-medium text-foreground-muted">
            {t.section.thesisTitle} · {thesis.date}
          </p>
          {detailed ? (
            <ThesisDetailed />
          ) : (
            <>
              <h3 className="mt-2 text-xl font-medium tracking-tight">{thesis.title}</h3>
              <p className="mt-1 text-foreground-dim">{thesis.subtitle}</p>
              <p className="mt-2 text-sm text-foreground-muted">
                {thesis.institution} · {t.thesis.advisedBy} {thesis.advisor}
              </p>
            </>
          )}
        </article>
      </div>
    </section>
  );
}

function Publication({ id, paper }: { id: string; paper: Paper }) {
  const { lang } = useLanguage();
  const { detailed } = useViewMode();
  const t = useT();
  const date = new Intl.DateTimeFormat(lang === "es" ? "es-CL" : "en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(paper.date));

  return (
    <article id={id} data-agent-target aria-labelledby={`${id}-title`} className="py-7 first:pt-0 last:pb-0">
      <p className="flex flex-wrap items-center gap-x-3 text-sm text-foreground-muted">
        <span className="font-medium text-accent-warm">{paper.venue}</span>
        <time className="first-letter:uppercase" dateTime={paper.date}>
          {date}
        </time>
      </p>
      <h3
        id={`${id}-title`}
        lang="en"
        className="mt-2 text-[1.3rem] font-medium leading-snug tracking-tight sm:text-2xl"
      >
        <a
          href={paper.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-start justify-between gap-4 text-pretty hover:text-accent-warm"
        >
          {paper.title}
          <ArrowUpRight
            aria-hidden
            className="mt-1 size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </a>
      </h3>
      <p className="mt-2 text-sm text-foreground-muted">{paper.authors.join(", ")}</p>
      <p className="mt-3 max-w-[72ch] text-pretty leading-relaxed text-foreground-dim">{paper.summary}</p>
      {detailed && paper.details && (
        <p className="mt-2 max-w-[72ch] leading-relaxed text-foreground-dim">{paper.details}</p>
      )}
      <div className="mt-2 flex gap-6 text-sm font-medium">
        <a className="text-link" href={paper.url} target="_blank" rel="noopener noreferrer">
          arXiv <ArrowUpRight aria-hidden className="size-4" />
        </a>
        <a className="text-link" href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
          <FileText aria-hidden className="size-4" /> PDF
        </a>
        {paper.codeUrl && (
          <a className="text-link" href={paper.codeUrl} target="_blank" rel="noopener noreferrer">
            <GithubIcon className="size-4" /> {t.section.code}
          </a>
        )}
      </div>
      {id === "transfer-paper" && (
        <div className="mt-2">
          <DiagramDisclosure
            key={String(detailed)}
            label={
              lang === "es" ? "Cómo se transfiere un dato entre modelos" : "How a fact moves between models"
            }
          >
            <TransferDiagram />
          </DiagramDisclosure>
        </div>
      )}
    </article>
  );
}

function ThesisDetailed() {
  const { lang } = useLanguage();
  const locale = lang === "es" ? "es-CL" : "en-US";
  const { thesis } = useData();
  const t = useT();
  return (
    <div className="mt-3 space-y-3">
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="text-2xl font-semibold text-[var(--foreground)]">{thesis.title}</h3>
          <p className="mt-1 text-base text-[var(--foreground-dim)]">{thesis.subtitle}</p>
        </div>

        <p className="text-sm leading-relaxed text-[var(--foreground-dim)]">{thesis.abstract}</p>

        <dl className="grid grid-cols-2 gap-3 md:col-span-2 sm:grid-cols-4">
          <DetailedStat label={t.thesis.configs} value={thesis.stats.configs.toLocaleString(locale)} />
          <DetailedStat label={t.thesis.pValue} value={thesis.stats.pValue} />
          <DetailedStat
            label={t.thesis.cohenD}
            value={thesis.stats.cohenD.toLocaleString(locale, { minimumFractionDigits: 2 })}
          />
          <DetailedStat label={t.thesis.winRate} value={thesis.stats.winRate} />
        </dl>

        <div className="md:col-span-2 flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[var(--foreground-muted)]">
            {t.thesis.advisedBy} {thesis.advisor}
          </span>
        </div>
      </div>

      <DiagramDisclosure
        label={
          lang === "es"
            ? "Cómo se seleccionan los ejemplos de entrenamiento"
            : "How training examples are selected"
        }
      >
        <ThesisScatter />
      </DiagramDisclosure>
    </div>
  );
}

function DetailedStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-y border-border py-3">
      <dt className="text-[10px] font-semibold uppercase tracking-wide sm:tracking-[0.14em] text-[var(--foreground-muted)]">
        {label}
      </dt>
      <dd className="mt-1 font-mono text-base text-[var(--accent-warm)]">{value}</dd>
    </div>
  );
}
