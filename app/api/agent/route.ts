import OpenAI from "openai";
import { CV_TOOLS, runCvTool } from "@/lib/agent/tools";
import { SYSTEM_PROMPTS, AGENT_MODEL, type SiteView } from "@/lib/agent/prompt";
import { isPageTarget, targetForView, type PageTarget } from "@/lib/agent/targets";
import {
  JD_PREFIX,
  samplePosting,
  type Citation,
  validateEmailDraft,
  validateMatchReport,
  type EmailDraft,
  type MatchReport,
} from "@/lib/agent/match";
import { localAnswer, sampleReport } from "@/lib/agent/local";
import { cases, isCaseId, type CaseId } from "@/lib/agent/cases";

import { profileStatic, type Lang } from "@/lib/cvData";
import {
  checkBudget,
  checkRate,
  recordTokens,
  sanitizeMessages,
  LIMITS,
  type ChatTurn,
} from "@/lib/agent/guards";

export const maxDuration = 60;

// Tours run one model call per stop, often preceded by sequential data
// fetches to ground the stop notes (parallel tool calls are off outside
// match turns), so the loop needs generous headroom: worst observed tour is
// 4 fetches + 5 stops + closing text = 10 calls.
const MAX_LLM_ITERATIONS = 12;
// Dwell before every scroll after a turn's first: tours would otherwise jump
// stop to stop as fast as the model iterates, before the page even settles.
const TOUR_STOP_DWELL_MS = 2400;
const MAX_OUTPUT_TOKENS = 360; // short answers, but a draft_email payload needs room
const MAX_OUTPUT_TOKENS_MATCH = 1300; // a report_match payload alone runs several hundred tokens
// Chips under an answer linking to the page locations the data tools drew on.
const MAX_SOURCE_CHIPS = 3;

type Wire =
  | { type: "mode"; mode: "live" | "library" | "search"; model?: string }
  | { type: "trace"; t: number; kind: string; label: string; detail?: string }
  | { type: "delta"; text: string }
  | { type: "ui"; action: "case"; topic: CaseId }
  | { type: "ui"; action: "scroll_to"; target: PageTarget }
  | { type: "ui"; action: "match_report"; report: MatchReport }
  | { type: "ui"; action: "email_draft"; draft: EmailDraft }
  | { type: "sources"; targets: PageTarget[]; evidence?: Citation[] }
  | { type: "done"; t: number };

const enc = new TextEncoder();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function POST(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return Response.json({ error: "missing body" }, { status: 400 });
  const decoder = new TextDecoder();
  let raw = "",
    bytes = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > LIMITS.maxBodyBytes) {
      await reader.cancel();
      return Response.json({ error: "payload too large" }, { status: 413 });
    }
    raw += decoder.decode(value, { stream: true });
  }
  raw += decoder.decode();
  let body: { messages?: unknown; lang?: unknown; view?: unknown; topic?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  const turns = sanitizeMessages(body?.messages);
  const lang = body?.lang === "es" ? "es" : "en";
  const view: SiteView = body?.view === "concise" ? "concise" : "technical";
  if (!turns) {
    return Response.json({ error: "invalid messages" }, { status: 400 });
  }

  const question = turns[turns.length - 1].content;
  const topic = isCaseId(body.topic) && cases(lang)[body.topic].title === question ? body.topic : null;
  const sample = question === JD_PREFIX + "\n" + samplePosting(lang) ? sampleReport(lang) : null;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  // The eval runner authenticates with EVAL_KEY to skip per-IP rate limits —
  // a full suite from one IP would otherwise trip its own guardrails.
  const isEvalRun =
    Boolean(process.env.EVAL_KEY) && request.headers.get("x-eval-key") === process.env.EVAL_KEY;
  const live =
    !topic &&
    !sample &&
    Boolean(process.env.OPENAI_API_KEY) &&
    (isEvalRun || (checkBudget().ok && checkRate(ip).ok));

  const t0 = Date.now();
  const cancel = new AbortController();
  const signal = AbortSignal.any([request.signal, cancel.signal]);
  const stream = new ReadableStream<Uint8Array>({
    cancel() {
      cancel.abort();
    },
    async start(controller) {
      let closed = false;
      let answered = false;
      const send = (msg: Wire) => {
        if ((msg.type === "delta" && msg.text.trim()) || (msg.type === "ui" && msg.action !== "scroll_to"))
          answered = true;
        if (closed) return;
        try {
          controller.enqueue(enc.encode(`data: ${JSON.stringify(msg)}\n\n`));
        } catch {
          closed = true;
        }
      };
      const trace = (kind: string, label: string, detail?: string) =>
        send({ type: "trace", t: Date.now() - t0, kind, label, detail });
      signal.addEventListener(
        "abort",
        () => {
          if (!closed) {
            closed = true;
            try {
              controller.close();
            } catch {
              /* reader canceled */
            }
          }
        },
        { once: true },
      );

      try {
        if (sample) {
          send({ type: "mode", mode: "library" });
          trace(
            "result",
            "sample_report",
            lang === "es" ? "Ejemplo con datos del CV" : "Illustrative CV comparison",
          );
          send({ type: "ui", action: "match_report", report: sample });
        } else if (topic) {
          send({ type: "mode", mode: "library" });
          trace("tool", "explain_case");
          presentCase(topic, lang, send, trace);
        } else if (live) {
          const deadline = AbortSignal.any([signal, AbortSignal.timeout(45000)]);
          await runLive(turns, view, lang, send, trace, deadline);
          if (!answered && !signal.aborted) throw new Error("Empty response");
        } else {
          await runSearch(question, lang, view, send, trace, signal);
        }
      } catch {
        if (signal.aborted) return;
        trace("error", "interrupted", "response incomplete");
        if (!answered) await runSearch(question, lang, view, send, trace, signal);
        else
          send({
            type: "delta",
            text: lang === "es" ? "\nRespuesta interrumpida." : "\nResponse interrupted.",
          });
      } finally {
        send({ type: "done", t: Date.now() - t0 });
        if (!closed) controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    },
  });
}

// ── Live mode: manual streaming tool loop (Responses API) ───────────────────
async function runLive(
  turns: ChatTurn[],
  view: SiteView,
  lang: Lang,
  send: (m: Wire) => void,
  trace: (kind: string, label: string, detail?: string) => void,
  signal: AbortSignal,
) {
  send({ type: "mode", mode: "live", model: AGENT_MODEL });
  trace(
    "guard",
    "input guard",
    `length ok · rate ok · turn ${turns.filter((t) => t.role === "user").length}/${LIMITS.maxUserTurns}`,
  );

  const client = new OpenAI({ maxRetries: 0 });
  const input: OpenAI.Responses.ResponseInputItem[] = turns.map((t) => ({
    role: t.role,
    content: t.content,
  }));
  const hasJd = turns[turns.length - 1].content.startsWith(JD_PREFIX);
  const retrieved = new Map<string, Citation>();
  let searched = false;
  let rejectedReports = 0;
  const tools = CV_TOOLS.filter((tool) =>
    hasJd ? tool.name === "search_cv" || tool.name === "report_match" : tool.name !== "report_match",
  );
  const maxOutputTokens = hasJd ? MAX_OUTPUT_TOKENS_MATCH : MAX_OUTPUT_TOKENS;
  let scrollsSent = 0;
  let textSent = false;
  let notesSent = 0;
  // Page locations the data tools drew on, in first-use order, for the source chips.
  const sources: PageTarget[] = [];
  const addSources = (targets: PageTarget[]) => {
    for (const t of targets) {
      const visible = targetForView(t, view);
      if (visible && !sources.includes(visible)) sources.push(visible);
    }
  };

  // show_section notes are assistant prose carried as a tool argument (terse
  // models won't interleave text with tool calls); stream them word by word
  // so they read like the model's own typing.
  const streamNote = async (note: string) => {
    const words = note
      .replace(/^[•-]\s*/, "")
      .split(/\s+/)
      .slice(0, 20);
    send({ type: "delta", text: (textSent ? "\n" : "") + "• " });
    for (let i = 0; i < words.length; i += 3) {
      send({ type: "delta", text: (i > 0 ? " " : "") + words.slice(i, i + 3).join(" ") });
      textSent = true;
      await sleep(24);
    }
  };

  for (let iter = 0; iter < MAX_LLM_ITERATIONS; iter++) {
    signal.throwIfAborted();
    trace(
      "llm",
      AGENT_MODEL,
      iter === 0 ? "streaming · reasoning none · tools available" : "continuing with tool results",
    );

    const stream = await client.responses.create(
      {
        model: AGENT_MODEL,
        instructions: SYSTEM_PROMPTS[view],
        input,
        tools,
        // One tool call per response keeps tours honest — each stop's scroll
        // arrives with its narration instead of one batched call chain. Match
        // turns keep parallel calls: they fan out over several data tools.
        parallel_tool_calls: hasJd,
        reasoning: { effort: "none" }, // non-reasoning mode
        // Sampling params are accepted only because reasoning is off; low
        // temperature damps rare-token glitches (cross-script token bleed).
        temperature: 0.2,
        text: { verbosity: "low" },
        max_output_tokens: maxOutputTokens,
        store: false, // stateless; the disclaimer promises no stored conversations
        stream: true,
      },
      { signal },
    );

    let completed: OpenAI.Responses.Response | null = null;
    let responseHasText = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") {
        // Section notes already answer the question; do not append a duplicate recap.
        if (notesSent > 0 || (hasJd && searched)) continue;
        // Glue a space between a previously streamed note and fresh text.
        const glue = !responseHasText && textSent && !/^\s/.test(event.delta) ? " " : "";
        responseHasText = true;
        textSent = true;
        send({ type: "delta", text: glue + event.delta });
      } else if (event.type === "response.output_item.added" && event.item.type === "function_call") {
        trace("tool", event.item.name, "function_call requested");
      } else if (event.type === "response.completed") {
        completed = event.response;
      }
    }
    if (!completed) throw new Error("Incomplete response");

    const u = completed.usage;
    if (u) {
      recordTokens(u.input_tokens + u.output_tokens);
      trace(
        "usage",
        "usage",
        `in ${u.input_tokens} · out ${u.output_tokens} · cached ${u.input_tokens_details?.cached_tokens ?? 0}`,
      );
    }

    const calls = completed.output.filter(
      (o): o is OpenAI.Responses.ResponseFunctionToolCall => o.type === "function_call",
    );
    if (calls.length === 0) {
      // Final answer — text already streamed. Tours carry their own notes; no chips there.
      if (textSent && notesSent === 0 && sources.length) {
        const targets = sources.slice(0, MAX_SOURCE_CHIPS);
        const facts = [...retrieved.values()];
        const evidence = targets
          .map((target) => facts.find((f) => f.page === target))
          .filter((f): f is Citation => !!f);
        send({ type: "sources", targets, evidence });
      }
      return;
    }

    // store:false → stateless: echo the model's output items back, then
    // append one function_call_output per call.
    input.push(...(completed.output as OpenAI.Responses.ResponseInputItem[]));

    for (const call of calls) {
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(call.arguments || "{}");
      } catch {
        // leave args empty; the tool reports what it can
      }
      let out: string;
      if (!args || typeof args !== "object" || !tools.some((tool) => tool.name === call.name)) {
        out = JSON.stringify({ error: "invalid tool or arguments" });
      } else if (call.name === "explain_case" && isCaseId(args.topic)) {
        presentCase(args.topic, lang, send, trace);
        return;
      } else if (call.name === "show_section") {
        // UI tool: executes in the visitor's browser via a wire event. On the
        // concise view, demo targets fall back to the company card they belong to.
        const requested = args.section;
        const note = typeof args.note === "string" ? args.note.trim().slice(0, 400) : "";
        const target = isPageTarget(requested) ? targetForView(requested, view) : null;
        const hidden = isPageTarget(requested) && target === null;
        if (target) {
          if (scrollsSent > 0) await sleep(TOUR_STOP_DWELL_MS);
          signal.throwIfAborted();
          addSources([target]);
          send({ type: "ui", action: "scroll_to", target });
          scrollsSent++;
          if (note) {
            await streamNote(note);
            notesSent++;
          }
          out = JSON.stringify({
            ok: true,
            now_in_view: target,
            ...(note
              ? { note_delivered: "the visitor already read your note — never repeat it in reply text" }
              : {
                  // Outside tours a bare scroll reads as a non-answer; ask for a caption.
                  next: "Now give one sentence with the key fact about what is on screen (look it up first if you have not). Do not mention scrolling.",
                }),
          });
          trace(
            "result",
            call.name,
            `→ scrolled to #${target}${target !== requested ? ` (concise view fallback for ${String(requested)})` : ""}${note ? " · note streamed" : ""}`,
          );
        } else {
          out = JSON.stringify({
            error: hidden
              ? `${String(requested)} is not on the visitor's concise view — describe it in words instead`
              : "unknown target",
          });
          trace(
            "result",
            call.name,
            hidden ? `#${String(requested)} hidden in concise view` : "unknown target",
          );
        }
      } else if (call.name === "report_match") {
        // UI tool: the table renders in the visitor's chat, not as text.
        const report = searched && validateMatchReport(args, retrieved);
        if (report) {
          send({ type: "ui", action: "match_report", report });

          trace("result", call.name, `→ rendered ${report.rows.length} rows · fit ${report.fit}`);
          return;
        } else {
          if (++rejectedReports >= 2) throw new Error("Invalid citations");
          out = JSON.stringify({
            error:
              "Search first. Use 1–6 distinct rows. Each met/partial row needs the exact evidenceId of a search result from this turn. Missing rows need null.",
          });
          trace("result", call.name, "invalid payload rejected");
        }
      } else if (call.name === "draft_email") {
        // UI tool: a mailto card. The recipient is fixed server-side, never model-chosen.
        const draft = validateEmailDraft(args, profileStatic.email);
        if (draft) {
          send({ type: "ui", action: "email_draft", draft });

          trace("result", call.name, `→ draft to ${draft.to} · ${draft.body.split(/\s+/).length} words`);
          return;
        } else {
          out = JSON.stringify({ error: "invalid draft: expected {subject, body}" });
          trace("result", call.name, "invalid payload rejected");
        }
      } else {
        const result = runCvTool(call.name, args);
        if (call.name === "search_cv" && typeof args.query === "string" && args.query.trim()) searched = true;
        for (const { id, fact, page } of result.facts ?? []) {
          const visible = targetForView(page, view);
          retrieved.set(id, { fact, page: visible ?? page });
        }
        out = result.output;
        addSources(result.sources);
        trace("result", call.name, result.summary);
      }
      input.push({ type: "function_call_output", call_id: call.call_id, output: out });
      // Tours finish at contact; avoid another model call just for a closing recap.
      if (call.name === "show_section" && args.section === "contact" && scrollsSent >= 3) return;
    }
  }
  throw new Error("Iteration cap");
}

type Send = (m: Wire) => void;
type Trace = (kind: string, label: string, detail?: string) => void;

function presentCase(topic: CaseId, lang: Lang, send: Send, trace: Trace) {
  const item = cases(lang)[topic];
  trace("result", "explain_case", topic);
  send({ type: "delta", text: item.answer });
  send({ type: "ui", action: "case", topic });
  send({ type: "sources", targets: [item.source] });
}

async function runSearch(
  question: string,
  lang: Lang,
  view: SiteView,
  send: Send,
  trace: Trace,
  signal: AbortSignal,
) {
  const es = lang === "es";
  send({ type: "mode", mode: "search" });
  if (
    /^(Give me the 30-second tour of this site|Dame el tour de 30 segundos por este sitio)\.?$/i.test(
      question,
    )
  ) {
    const stops: [PageTarget, string][] = [
      [
        "experience",
        es ? "Itaú y Doctor911 · Sistemas multiagente" : "Itaú and Doctor911 · Multi-agent systems",
      ],
      [
        "transfer-paper",
        es ? "Investigación · Transferencia entre modelos" : "Research · Transferring facts between models",
      ],
      [
        "projects",
        es ? "Proyectos · Tasación de autos a partir de fotos" : "Projects · Vehicle valuation from photos",
      ],
      ["contact", es ? "Contacto · Correo y LinkedIn" : "Contact · Email and LinkedIn"],
    ];
    for (const [target, text] of stops) {
      if (signal.aborted) return;
      send({ type: "ui", action: "scroll_to", target });
      send({ type: "delta", text: "• " + text + "\n" });
      if (target !== "contact") await sleep(TOUR_STOP_DWELL_MS);
    }
    send({ type: "sources", targets: ["experience", "transfer-paper", "projects", "contact"] });
    return;
  }
  if (/^(Help me write to Benjamín|Ayúdame a escribirle a Benjamín)\.?$/i.test(question)) {
    send({
      type: "ui",
      action: "email_draft",
      draft: {
        to: profileStatic.email,
        subject: es ? "Conversación sobre [proyecto]" : "A conversation about [project]",
        body: es
          ? "Hola Benjamín,\n\nSoy [nombre] de [empresa]. Me interesa tu trabajo en [tema]. ¿Tienes tiempo esta semana para conversar sobre [proyecto]?\n\nSaludos,\n[nombre]"
          : "Hi Benjamín,\n\nI’m [name] from [company]. I’m interested in your work on [topic]. Do you have time this week to discuss [project]?\n\nBest,\n[name]",
      },
    });
    return;
  }
  trace("tool", "local_search");
  const answer = localAnswer(question, lang);
  trace("result", "local_search", answer.targets.join(", "));
  send({ type: "delta", text: answer.text });
  if (answer.topic) send({ type: "ui", action: "case", topic: answer.topic });
  const targets = answer.targets.map((t) => targetForView(t, view)).filter((t): t is PageTarget => !!t);
  send({ type: "sources", targets: [...new Set(targets)] });
}
