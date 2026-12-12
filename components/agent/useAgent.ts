"use client";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/Language";
import { useT } from "@/lib/i18n";
import { isCaseId, type CaseId } from "@/lib/agent/cases";
import { JD_PREFIX, type EmailDraft, type MatchReport, type Citation } from "@/lib/agent/match";
import { isPageTarget, type PageTarget } from "@/lib/agent/targets";

export type TraceEv = { t: number; kind: string; label: string; detail?: string };
export type ChatMsg = {
  role: "user" | "assistant";
  content: string;
  report?: MatchReport;
  email?: EmailDraft;
  sources?: PageTarget[];
  evidence?: Citation[];
  topic?: CaseId;
  mode?: "live" | "search" | "library";
  model?: string;
  traces?: TraceEv[];
  elapsed?: number;
  failed?: boolean;
};

// Prior reports retain the assessment without repeatedly sending the original job posting.
function toWireTurn(m: ChatMsg) {
  const parts = [m.content.trim()];
  if (m.content.startsWith(JD_PREFIX)) parts[0] = "[Previous job description omitted]";
  if (m.report)
    parts.push(
      `[Match table shown] ${m.report.role} · ${m.report.rows.map((r) => `${r.requirement}: ${r.verdict} (${r.evidence})`).join("; ")}`,
    );
  if (m.email) parts.push(`[Email draft shown] Subject: ${m.email.subject}\n${m.email.body}`);
  return { role: m.role, content: parts.filter(Boolean).join("\n").slice(0, 1800) || "(no answer)" };
}

export function useAgent(detailed: boolean, focus: (target: PageTarget) => void) {
  const { lang } = useLanguage();
  const t = useT();
  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const [streaming, setStreaming] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      active.current?.abort();
      active.current = null;
    },
    [],
  );
  function reset() {
    active.current?.abort();
    active.current = null;
    setStreaming(false);
    setMsgs([]);
  }
  async function ask(question: string, topic?: CaseId, retry = false) {
    const content = question.trim();
    if (!content || active.current) return;
    const ac = new AbortController();
    active.current = ac;
    const history = retry ? msgs.slice(0, -2) : msgs;
    const user: ChatMsg = { role: "user", content, topic };
    let answer: ChatMsg = { role: "assistant", content: "", traces: [] };
    function patch(changes: Partial<ChatMsg>) {
      if (active.current !== ac) return;
      answer = { ...answer, ...changes };
      setMsgs([...history, user, answer]);
    }
    setStreaming(true);
    patch({});
    let done = false;
    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lang,
          topic,
          view: detailed ? "technical" : "concise",
          messages: [...history.slice(-12).map(toWireTurn), { role: "user", content }],
        }),
        signal: AbortSignal.any([ac.signal, AbortSignal.timeout(58000)]),
      });
      if (!response.ok || !response.body) throw new Error("Request failed");
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      while (!done) {
        const chunk = await reader.read();
        if (chunk.done) break;
        if (active.current !== ac) return;
        ac.signal.throwIfAborted();
        buffer += chunk.value;
        const frames = buffer.split("\n\n");
        buffer = frames.pop() ?? "";
        for (const frame of frames) {
          if (!frame.startsWith("data: ")) continue;
          const event = JSON.parse(frame.slice(6));
          switch (event.type) {
            case "delta":
              patch({ content: answer.content + event.text });
              break;
            case "mode":
              patch({ mode: event.mode, model: event.model });
              break;
            case "trace":
              patch({ traces: [...(answer.traces ?? []), event] });
              break;
            case "sources":
              patch({ sources: event.targets.filter(isPageTarget), evidence: event.evidence });
              break;
            case "ui":
              if (event.action === "scroll_to" && isPageTarget(event.target)) focus(event.target);
              if (event.action === "email_draft") patch({ email: event.draft });
              if (event.action === "match_report") patch({ report: event.report });
              if (event.action === "case" && isCaseId(event.topic)) patch({ topic: event.topic });
              break;
            case "done":
              done = true;
              patch({ elapsed: event.t });
              break;
          }
        }
      }
      if (!done || !(answer.content.trim() || answer.email || answer.report))
        throw new Error("Incomplete response");
    } catch {
      patch({
        failed: true,
        content:
          answer.content ||
          (ac.signal.aborted ? (lang === "es" ? "Consulta detenida." : "Stopped.") : t.agent.errorLine),
      });
    } finally {
      if (active.current === ac) {
        active.current = null;
        setStreaming(false);
      }
    }
  }
  const last = msgs[msgs.length - 1];
  return {
    msgs,
    streaming,
    ask,
    reset,
    stop: () => active.current?.abort(),
    last,
    retry: () => ask(msgs[msgs.length - 2].content, msgs[msgs.length - 2].topic, true),
  };
}
