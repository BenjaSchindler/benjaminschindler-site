"use client";
import { useEffect, useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  ClipboardList,
  Copy,
  Download,
  Mail,
  Maximize2,
  Minimize2,
  PlayCircle,
  Send,
  X,
  RotateCcw,
  Square,
  BookOpen,
} from "lucide-react";
import { useT } from "@/lib/i18n";
import { useLanguage } from "@/lib/Language";
import { useViewMode } from "@/lib/ViewMode";
import { useData } from "@/lib/data";
import {
  JD_PREFIX,
  samplePosting,
  mailtoHref,
  matchEmailDraft,
  type EmailDraft,
  type MatchReport,
} from "@/lib/agent/match";
import { isPageTarget, resolveTarget, targetForView, type PageTarget } from "@/lib/agent/targets";
import { cases, CASE_IDS, type CaseId } from "@/lib/agent/cases";
import { palette } from "./viz/primitives/colors";
import { CaseFigure, CompassRose, FieldGuide } from "./agent/FieldGuide";
import { Activity, Evaluations } from "./agent/Activity";
import { useAgent } from "./agent/useAgent";

type Tab = "chat" | "trace" | "evals";
const iconButton = "grid size-9 shrink-0 place-items-center text-foreground-muted hover:text-accent-warm";
const VERDICT_COLORS: Record<MatchReport["rows"][number]["verdict"], string> = {
  met: palette.success,
  partial: palette.ochre,
  missing: palette.error,
};

// The show_section tool and the source chips land here: scroll the visitor to
// a section, card, or demo tab and pulse it briefly. Only known targets pass.
function focusOnPage(target: string, openDemo = false) {
  if (!isPageTarget(target)) return;
  const { elementId, tab } = resolveTarget(target);
  const el = document.getElementById(elementId);
  if (!el) return;
  if (tab && el instanceof HTMLDetailsElement) {
    window.dispatchEvent(new CustomEvent("agent:focus", { detail: { tab } }));
    // A tour can point at a demo. Only an explicit link opens it.
    if (openDemo) el.open = true;
  }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  el.classList.remove("agent-flash");
  // restart the animation if the same section is targeted twice
  void el.offsetWidth;
  el.classList.add("agent-flash");
  window.setTimeout(() => el.classList.remove("agent-flash"), 2000);
}

export function AgentWidget() {
  const { detailed, hydrated } = useViewMode();
  const t = useT();
  const { lang } = useLanguage();
  const es = lang === "es";
  const { profile } = useData();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [tab, setTab] = useState<Tab>("chat");
  const [input, setInput] = useState("");
  const [jd, setJd] = useState("");
  const [matching, setMatching] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [guide, setGuide] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const follow = useRef(true);
  const agent = useAgent(detailed, focusOnPage);
  const { msgs, last, streaming } = agent;
  const catalog = cases(lang);
  const currentTab = detailed ? tab : "chat";
  const home = guide || !msgs.length;

  function close() {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    if (open && currentTab === "chat" && !matching && window.matchMedia("(min-width:640px)").matches)
      inputRef.current?.focus({ preventScroll: true });
  }, [open, currentTab, matching]);
  useEffect(() => {
    const panel = chat.current;
    if (!panel || home) return;
    if (follow.current) {
      // Keep the start of a long report or a diagram visible.
      const latest = panel.lastElementChild as HTMLElement | null;
      panel.scrollTop = Math.min(panel.scrollHeight, latest?.offsetTop ?? panel.scrollHeight);
    }
  }, [msgs, home, open, currentTab, matching]);

  function ask(q: string, topic?: CaseId) {
    if (!q.trim() || streaming) return;
    follow.current = true;
    setTab("chat");
    setSelected(null);
    setGuide(false);
    setInput("");
    setMatching(false);
    void agent.ask(q, topic);
  }
  function show(target: PageTarget) {
    const visible = targetForView(target, detailed ? "technical" : "concise") ?? "experience";
    close();
    focusOnPage(visible, true);
  }
  function reset() {
    agent.reset();
    setInput("");
    setJd("");
    setMatching(false);
    setGuide(false);
    setTab("chat");
    setSelected(null);
  }
  const inspect = (index: number) => {
    setSelected(index);
    setTab("trace");
  };
  if (!hydrated) return null;
  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            id="portfolio-agent"
            aria-label={t.section.agentTitle}
            initial={reduced ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2 }}
            className="guide-panel z-50 print:hidden"
            data-expanded={expanded}
          >
            <header className="shrink-0 flex items-center gap-1 pl-4 pr-2 py-2 border-b border-border">
              <CompassRose busy={streaming} />
              <span className="ml-1 mr-auto font-serif text-lg leading-tight tracking-tight">
                {t.section.agentTitle}
              </span>
              {msgs.length > 0 && (
                <button
                  className={iconButton}
                  onClick={reset}
                  title={es ? "Nueva conversación" : "New conversation"}
                  aria-label={es ? "Nueva conversación" : "New conversation"}
                >
                  <RotateCcw className="size-4" />
                </button>
              )}
              <button
                className={iconButton}
                onClick={() => setExpanded(!expanded)}
                aria-label={expanded ? t.agent.shrinkChat : t.agent.expandChat}
              >
                {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
              </button>
              <button className={iconButton} onClick={close} aria-label={t.agent.closeChat}>
                <X className="size-5" />
              </button>
            </header>
            {detailed && !matching && (
              <div className="flex gap-5 px-4 border-b border-border text-[13px] shrink-0">
                {(["chat", "trace", "evals"] as const).map((value) => (
                  <button
                    key={value}
                    aria-pressed={currentTab === value}
                    className="py-2 border-b-2 border-transparent text-foreground-muted aria-pressed:border-accent-warm aria-pressed:text-foreground hover:text-accent-warm"
                    onClick={() => {
                      setSelected(null);
                      setTab(value);
                    }}
                  >
                    {value === "chat"
                      ? t.agent.chatTab
                      : value === "trace"
                        ? t.agent.traceTab
                        : t.agent.evalsTab}
                  </button>
                ))}
              </div>
            )}
            {matching ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!jd.trim() || streaming) return;
                  ask(JD_PREFIX + "\n" + jd.trim());
                  setJd("");
                }}
                className="guide-body p-4 space-y-3"
              >
                <h3 className="font-serif text-2xl">{t.agent.matchButton}</h3>
                <p className="text-sm text-foreground-dim">{t.agent.matchHint}</p>
                <button
                  type="button"
                  className="text-[13px] text-accent-warm underline underline-offset-4 disabled:text-foreground-muted disabled:no-underline"
                  disabled={!!jd.trim()}
                  onClick={() => setJd(samplePosting(lang))}
                >
                  {jd === samplePosting(lang)
                    ? es
                      ? "Ejemplo preparado · Sin llamada al modelo"
                      : "Worked example · No model call"
                    : es
                      ? "Usar una vacante de ejemplo"
                      : "Try a sample job posting"}
                </button>
                <textarea
                  maxLength={16000}
                  autoFocus
                  aria-label={t.agent.jdLabel}
                  placeholder={t.agent.matchPlaceholder}
                  className="block w-full h-[clamp(5rem,24dvh,13rem)] resize-none rounded border border-border-strong p-3 text-sm"
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                />
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="tabular-nums text-foreground-muted">{jd.length} / 16000</span>
                  <button
                    type="button"
                    className="ml-auto py-3"
                    onClick={() => {
                      setMatching(false);
                      setJd("");
                    }}
                  >
                    {t.agent.matchCancel}
                  </button>
                  <button
                    type="submit"
                    className="rounded px-3 py-3 bg-foreground text-background disabled:opacity-40"
                    disabled={!jd.trim() || streaming}
                  >
                    {t.agent.matchRun}
                  </button>
                </div>
              </form>
            ) : currentTab === "trace" ? (
              <Activity turn={selected === null ? last : msgs[selected]} />
            ) : currentTab === "evals" ? (
              <Evaluations />
            ) : (
              <>
                <div
                  className="relative guide-body px-4 py-3 sm:px-5"
                  ref={chat}
                  key={home ? "guide" : "messages"}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
                  }}
                >
                  {home ? (
                    <>
                      {msgs.length > 0 && (
                        <button
                          className="text-sm text-accent-warm pb-3"
                          onClick={() => {
                            follow.current = true;
                            setGuide(false);
                          }}
                        >
                          ← {es ? "Volver a la conversación" : "Back to conversation"}
                        </button>
                      )}
                      <FieldGuide ask={ask} match={() => setMatching(true)} />
                    </>
                  ) : (
                    msgs.map((m, i) => {
                      const pending = streaming && i === msgs.length - 1;
                      const isPosting = m.content.startsWith(JD_PREFIX);
                      const sources = [
                        ...new Set(
                          m.sources
                            ?.map((s) => targetForView(s, detailed ? "technical" : "concise"))
                            .filter((s): s is PageTarget => !!s),
                        ),
                      ];
                      const topic =
                        m.topic ??
                        (sources.length === 1 && !msgs[i - 1]?.content.startsWith(JD_PREFIX)
                          ? CASE_IDS.find((id) => sources.includes(catalog[id].source))
                          : undefined);
                      const mode =
                        m.mode === "library" && m.report
                          ? es
                            ? "Ejemplo resuelto"
                            : "Worked example"
                          : m.mode === "library"
                            ? es
                              ? "Caso del portafolio"
                              : "Portfolio case"
                            : m.mode === "search"
                              ? es
                                ? "Consulta sin IA"
                                : "Without AI"
                              : t.agent.live;
                      if (m.role === "user")
                        return (
                          <div
                            key={i}
                            className="bg-surface ml-auto max-w-[92%] rounded border-l-2 border-accent-warm px-3 py-2 text-sm my-3 w-fit"
                          >
                            {isPosting ? (
                              <details>
                                <summary className="cursor-pointer">{t.agent.jdLabel}</summary>
                                <p className="whitespace-pre-wrap">{m.content.slice(JD_PREFIX.length)}</p>
                              </details>
                            ) : (
                              m.content
                            )}
                          </div>
                        );
                      return (
                        <div key={i} className="pb-3 pt-1">
                          <div className="flex items-center gap-2 text-xs text-foreground-muted">
                            <span className="size-2 rounded-full bg-sun" aria-hidden />
                            {m.mode ? mode : t.agent.agentLabel}
                            {detailed && (
                              <button
                                className="ml-auto underline-offset-2 hover:underline"
                                onClick={() => inspect(i)}
                              >
                                {m.elapsed != null && m.mode === "live" ? m.elapsed + " ms · " : ""}
                                {t.agent.traceTab} ↗
                              </button>
                            )}
                          </div>
                          {pending && !m.content && !m.email && !m.report && (
                            <div
                              className="flex items-center gap-2 py-4 text-sm text-foreground-dim"
                              role="status"
                            >
                              <CompassRose busy />
                              {m.traces?.some((e) => e.kind === "result")
                                ? es
                                  ? "Preparando respuesta…"
                                  : "Preparing answer…"
                                : es
                                  ? "Consultando el CV…"
                                  : "Checking the CV…"}
                            </div>
                          )}
                          <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed">{m.content}</p>
                          {m.report && (
                            <MatchCard
                              report={m.report}
                              verdictColors={VERDICT_COLORS}
                              emailHref={mailtoHref(matchEmailDraft(m.report, profile.email, lang))}
                              resumeHref={t.resumeHref}
                              onShow={show}
                            />
                          )}
                          {m.email && <EmailCard draft={m.email} />}
                          {!pending && (
                            <>
                              <FollowUps sources={sources} detailed={detailed} onShow={show} onAsk={ask} />
                              {!!m.evidence?.length && (
                                <details className="text-xs mt-3">
                                  <summary className="text-accent-warm cursor-pointer py-2">
                                    {es ? "Fragmentos consultados" : "Retrieved excerpts"}
                                  </summary>
                                  {m.evidence.map(({ fact, page }) => (
                                    <blockquote
                                      className="border-l border-border-strong pl-3 mb-3 text-foreground-dim leading-relaxed"
                                      key={page}
                                    >
                                      <p lang="en">{fact}</p>
                                      <button className="mt-1 text-accent-warm" onClick={() => show(page)}>
                                        {t.agent.targets[page]} ↗
                                      </button>
                                    </blockquote>
                                  ))}
                                </details>
                              )}
                              {topic && (
                                <div className="mt-2 border-y border-border">
                                  <CaseFigure topic={topic} />
                                </div>
                              )}
                              {i === msgs.length - 1 &&
                                !streaming &&
                                (m.failed ? (
                                  <button
                                    className="text-link text-accent-warm text-sm"
                                    onClick={() => void agent.retry()}
                                  >
                                    {es ? "Reintentar" : "Try again"}
                                  </button>
                                ) : (
                                  topic &&
                                  msgs[i - 1].content !== catalog[topic].question && (
                                    <button
                                      className="text-left text-[13px] text-accent-warm py-3 hover:underline"
                                      onClick={() => ask(catalog[topic].question)}
                                    >
                                      {catalog[topic].question} →
                                    </button>
                                  )
                                ))}
                            </>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
                <div role="status" className="sr-only">
                  {!streaming && (last?.content || last?.report?.summary || last?.email?.subject)}
                </div>
                <form
                  className="flex gap-1 items-center p-2 border-t border-border shrink-0"
                  onSubmit={(e) => {
                    e.preventDefault();
                    ask(input);
                  }}
                >
                  {msgs.length > 0 && (
                    <button
                      type="button"
                      disabled={streaming}
                      className={iconButton}
                      onClick={() => {
                        follow.current = true;
                        setGuide(!guide);
                      }}
                      aria-label={es ? "Casos de ingeniería" : "Engineering cases"}
                    >
                      <BookOpen className="size-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={streaming}
                    onClick={() => setMatching(true)}
                    className={iconButton}
                    aria-label={t.agent.matchButton}
                    title={t.agent.matchButton}
                  >
                    <ClipboardList className="size-4" />
                  </button>
                  <input
                    ref={inputRef}
                    value={input}
                    maxLength={500}
                    onChange={(e) => setInput(e.target.value)}
                    aria-label={t.agent.inputPlaceholder}
                    placeholder={t.agent.inputPlaceholder}
                    className="flex-1 min-w-0 text-sm py-2 px-1 placeholder:text-foreground-muted"
                  />
                  {streaming ? (
                    <button
                      key="stop"
                      type="button"
                      className="grid size-10 place-items-center bg-accent-warm text-background rounded-full"
                      onClick={agent.stop}
                      aria-label={es ? "Detener" : "Stop"}
                    >
                      <Square className="size-4" fill="currentColor" />
                    </button>
                  ) : (
                    <button
                      key="send"
                      type="submit"
                      className="grid size-10 place-items-center bg-foreground text-background rounded-full disabled:opacity-40 hover:bg-accent-warm"
                      disabled={!input.trim()}
                      aria-label={t.agent.send}
                    >
                      <Send className="size-4" />
                    </button>
                  )}
                </form>
                <p className="px-4 pb-2 shrink-0 text-[11px] text-foreground-muted">{t.agent.disclaimer}</p>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="fixed bottom-4 right-4 z-50 pointer-events-none print:hidden">
        <button
          ref={launcher}
          onClick={() => setOpen(!open)}
          className="guide-launcher pointer-events-auto inline-flex h-12 min-w-12 gap-2 items-center justify-center rounded-full border border-foreground bg-foreground text-background shadow-md hover:bg-accent-dim sm:px-3"
          aria-label={open ? t.agent.closeChat : t.agent.openChat}
          aria-expanded={open}
          aria-controls="portfolio-agent"
        >
          {open ? (
            <X className="size-5" />
          ) : (
            <>
              <CompassRose busy={streaming} />
              <span className="hidden sm:inline text-sm pr-1">{es ? "Preguntar" : "Ask me"}</span>
            </>
          )}
        </button>
      </div>
    </>
  );
}
// ── Answer attachments ───────────────────────────────────────────────────────

const chipClass =
  "inline-flex items-center gap-1 rounded border border-[var(--border)] px-1.5 py-1.5 text-xs text-[var(--foreground-dim)] hover:border-[var(--accent)]/50 hover:text-[var(--foreground)] transition-colors";
const primaryButton =
  "inline-flex items-center gap-1.5 rounded-md bg-[var(--accent)] px-2.5 py-1 text-[11.5px] font-medium text-white hover:bg-[var(--accent-dim)] transition-colors";
const secondaryButton =
  "inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-2.5 py-1 text-[11.5px] text-[var(--foreground-dim)] hover:text-[var(--foreground)] transition-colors";

/** Source chips (where the answer's evidence lives on the page) plus up to two next steps. */
function FollowUps({
  sources,
  detailed,
  onShow,
  onAsk,
}: {
  sources: PageTarget[];
  detailed: boolean;
  onShow: (target: PageTarget) => void;
  onAsk: (question: string) => void;
}) {
  const t = useT();
  const { thesis, transferPaper } = useData();
  const has = (target: PageTarget) => sources.includes(target);
  const actions: {
    key: string;
    label: string;
    icon: typeof Mail;
    href?: string;
    external?: boolean;
    download?: boolean;
    run?: () => void;
  }[] = [];
  if (has("transfer-paper")) {
    actions.push({
      key: "transfer",
      label: "arXiv:2612.15723",
      icon: ArrowUpRight,
      href: transferPaper.url,
      external: true,
    });
  }
  if (has("transfer-paper") && transferPaper.codeUrl) {
    actions.push({
      key: "code",
      label: "GitHub",
      icon: ArrowUpRight,
      href: transferPaper.codeUrl,
      external: true,
    });
  }
  if (has("thesis") || has("thesis-paper")) {
    actions.push({
      key: "paper",
      label: "arXiv:2608.13866",
      icon: ArrowUpRight,
      href: thesis.paper.url,
      external: true,
    });
  }
  if (detailed && has("experience-doctor911") && !sources.some((s) => s.startsWith("doctor911-"))) {
    actions.push({
      key: "demo",
      label: t.agent.actions.demo,
      icon: PlayCircle,
      run: () => onShow("doctor911-whatsapp"),
    });
  }
  if (has("contact")) {
    actions.push({
      key: "cv",
      label: t.agent.actions.cv,
      icon: Download,
      href: t.resumeHref,
      download: true,
    });
    actions.push({
      key: "email",
      label: t.agent.actions.email,
      icon: Mail,
      run: () => onAsk(t.agent.emailQuestion),
    });
  }
  const shown = actions.slice(0, 2);
  if (sources.length === 0 && shown.length === 0) return null;

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {sources.length > 0 && (
        <span className="font-mono text-[10px] text-[var(--foreground-muted)]">{t.agent.sourcesLabel}</span>
      )}
      {sources.map((target) => (
        <button key={target} type="button" onClick={() => onShow(target)} className={chipClass}>
          {t.agent.targets[target]}
        </button>
      ))}
      {shown.map(({ key, label, icon: Icon, href, external, download, run }) =>
        href ? (
          <a
            key={key}
            href={href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            {...(download ? { download: "Benjamin_Schindler_CV.pdf" } : {})}
            className={`${chipClass} !border-[var(--accent)]/40 !text-[var(--foreground)]`}
          >
            <Icon aria-hidden className="size-3" /> {label}
          </a>
        ) : (
          <button
            key={key}
            type="button"
            onClick={run}
            className={`${chipClass} !border-[var(--accent)]/40 !text-[var(--foreground)]`}
          >
            <Icon aria-hidden className="size-3" /> {label}
          </button>
        ),
      )}
    </div>
  );
}

/** draft_email output: the visitor sends it from their own mail app; nothing is sent from here. */
function EmailCard({ draft }: { draft: EmailDraft }) {
  const t = useT();
  const { profile } = useData();
  const [copied, setCopied] = useState(false);
  // Defense in depth: the server already pins the recipient; pin it again here.
  const safe = { ...draft, to: profile.email };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${safe.subject}\n\n${safe.body}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard blocked: the mail button still works
    }
  };
  return (
    <div className="mt-2 rounded-md border border-[var(--border)] overflow-hidden">
      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[var(--surface-raised)] border-b border-[var(--border)] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--foreground-muted)]">
        <Mail aria-hidden className="size-3" /> {t.agent.emailCard.title}
      </div>
      <div className="space-y-1.5 px-3 py-2 text-[13px]">
        <p className="text-[var(--foreground-muted)]">
          {t.agent.emailCard.to}: <span className="text-[var(--foreground-dim)]">{safe.to}</span>
        </p>
        <p className="font-medium text-[var(--foreground)]">{safe.subject}</p>
        <p className="whitespace-pre-wrap leading-relaxed text-[var(--foreground-dim)]">{safe.body}</p>
      </div>
      <div className="flex flex-wrap gap-2 px-3 py-2 border-t border-[var(--border)]">
        <a href={mailtoHref(safe)} className={primaryButton}>
          <Mail aria-hidden className="size-3.5" /> {t.agent.emailCard.open}
        </a>
        <button type="button" onClick={copy} className={secondaryButton}>
          {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" />}
          {copied ? t.agent.emailCard.copied : t.agent.emailCard.copy}
        </button>
      </div>
    </div>
  );
}

/** report_match output: fit at a glance, one row per requirement, and the obvious next step. */
function MatchCard({
  report,
  verdictColors,
  emailHref,
  resumeHref,
  onShow,
}: {
  onShow: (target: PageTarget) => void;
  report: MatchReport;
  verdictColors: typeof VERDICT_COLORS;
  emailHref: string;
  resumeHref: string;
}) {
  const t = useT();
  const counts = (["met", "partial", "missing"] as const)
    .map((v) => [v, report.rows.filter((r) => r.verdict === v).length] as const)
    .filter(([, n]) => n > 0);
  const fitColor =
    report.fit === "strong"
      ? verdictColors.met
      : report.fit === "partial"
        ? verdictColors.partial
        : verdictColors.missing;
  return (
    <div className="mt-2 rounded-md border border-[var(--border)] overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 bg-[var(--surface-raised)] border-b border-[var(--border)]">
        <span className="text-[13px] font-medium text-[var(--foreground)]">{report.role}</span>
        <span
          className="ml-auto font-mono text-[9px] uppercase tracking-[0.1em] px-1.5 py-0.5 rounded border"
          style={{ color: fitColor, borderColor: fitColor }}
        >
          {t.agent.fit[report.fit]}
        </span>
        <span className="basis-full font-mono text-[10px] text-[var(--foreground-muted)]">
          {counts.map(([v, n]) => `${n} ${t.agent.verdicts[v]}`).join(" · ")}
        </span>
      </div>
      <ul className="divide-y divide-[var(--border)]">
        {report.rows.map((r, j) => (
          <li key={j} className="px-3 py-2 flex items-start gap-2">
            <span
              className="shrink-0 mt-px font-mono text-[9px] uppercase tracking-[0.1em] px-1.5 py-0.5 rounded border"
              style={{ color: verdictColors[r.verdict], borderColor: verdictColors[r.verdict] }}
            >
              {t.agent.verdicts[r.verdict]}
            </span>
            <div className="min-w-0">
              <span className="block text-[13px] leading-snug text-[var(--foreground)]">{r.requirement}</span>
              <span className="block mt-0.5 text-xs leading-snug text-[var(--foreground-muted)]">
                {r.evidence}
              </span>
              {r.citation && (
                <details className="mt-2 text-xs">
                  <summary className="cursor-pointer text-accent-warm">
                    {t.agent.sourcesLabel} · {t.agent.targets[r.citation.page]}
                  </summary>
                  <blockquote className="my-2 border-l border-border-strong pl-2 text-foreground-dim">
                    {r.citation.fact}
                  </blockquote>
                  <button
                    type="button"
                    className="text-accent-warm underline"
                    onClick={() => onShow(r.citation!.page)}
                  >
                    {t.agent.targets[r.citation.page]} ↗
                  </button>
                </details>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="px-3 py-2 border-t border-[var(--border)] bg-[var(--surface-raised)] text-[11.5px] leading-relaxed text-[var(--foreground-dim)]">
        {report.summary}
      </p>
      <div className="flex flex-wrap gap-2 px-3 py-2 border-t border-[var(--border)]">
        <a href={emailHref} className={primaryButton}>
          <Mail aria-hidden className="size-3.5" /> {t.agent.actions.matchEmail}
        </a>
        <a href={resumeHref} download="Benjamin_Schindler_CV.pdf" className={secondaryButton}>
          <Download aria-hidden className="size-3.5" /> {t.agent.actions.cv}
        </a>
      </div>
    </div>
  );
}
