"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  Check,
  FileText,
  Fingerprint,
  GitBranch,
  LockKeyhole,
  ShoppingCart,
  Stethoscope,
} from "lucide-react";
import { useLanguage } from "@/lib/Language";
import { DemoControls, useDemoPlayback } from "./primitives/DemoPlayback";

export function HarnessDiagram() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [choice, setChoice] = useState(0);
  const examples = es
    ? [
        {
          label: "Pago",
          query: "Quiero pagar mi pedido",
          route: "Comercio",
          tool: "Transbank",
          result: "Enlace de pago preparado",
          icon: ShoppingCart,
        },
        {
          label: "Soporte",
          query: "¿Dónde veo mi pedido?",
          route: "Soporte",
          tool: "Supabase",
          result: "Consulta del estado del pedido",
          icon: FileText,
        },
        {
          label: "Aprobación",
          query: "Necesito una aprobación clínica",
          route: "Revisión médica",
          tool: "Profesional de salud",
          result: "Derivación a revisión humana",
          icon: Stethoscope,
        },
      ]
    : [
        {
          label: "Payment",
          query: "I'd like to pay for my order",
          route: "Commerce",
          tool: "Transbank",
          result: "Payment link prepared",
          icon: ShoppingCart,
        },
        {
          label: "Support",
          query: "Where can I find my order?",
          route: "Support",
          tool: "Supabase",
          result: "Order status lookup",
          icon: FileText,
        },
        {
          label: "Approval",
          query: "I need a clinical approval",
          route: "Medical review",
          tool: "Health professional",
          result: "Routed to human review",
          icon: Stethoscope,
        },
      ];
  const selected = examples[choice];
  const Icon = selected.icon;
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          "El paciente envía la solicitud por WhatsApp.",
          "LangGraph identifica qué tipo de solicitud es.",
          choice === 2
            ? "La aprobación queda a cargo de un profesional de salud."
            : `El agente de ${selected.route.toLowerCase()} utiliza ${selected.tool}.`,
          selected.result + ".",
        ]
      : [
          "The patient sends a request on WhatsApp.",
          "LangGraph identifies the type of request.",
          choice === 2
            ? "A health professional must review the request."
            : `The ${selected.route.toLowerCase()} agent uses ${selected.tool}.`,
          selected.result + ".",
        ],
  );
  return (
    <div ref={ref} className="demo-surface">
      <div className="p-4 sm:p-5">
        <div
          role="group"
          aria-label={es ? "Tipo de solicitud" : "Request type"}
          className="flex flex-wrap gap-2"
        >
          {examples.map((item, i) => (
            <button
              key={i}
              className="demo-choice"
              aria-pressed={choice === i}
              onClick={() => {
                setChoice(i);
                demo.replay();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-5 min-h-14 rounded-xl rounded-bl-sm border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm leading-relaxed">
          {selected.query}
        </div>
        <div className="relative flex h-28 items-center justify-center">
          <div aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-[var(--border-strong)]" />
          <motion.div
            initial={false}
            animate={{ scale: demo.step === 1 && !demo.reduced ? 1.06 : 1 }}
            transition={{ duration: demo.reduced ? 0 : 0.3 }}
            className="relative flex size-20 items-center justify-center rounded-full border border-[var(--accent-warm)]/50 bg-[var(--background)]"
          >
            <svg aria-hidden viewBox="0 0 80 80" className="absolute inset-0 size-full -rotate-90">
              <circle cx="40" cy="40" r="37" fill="none" stroke="var(--border)" />
              <motion.circle
                cx="40"
                cy="40"
                r="37"
                fill="none"
                stroke="var(--accent-warm)"
                strokeWidth="2"
                initial={false}
                animate={{ pathLength: demo.step >= 1 ? 1 : 0 }}
                transition={{ duration: demo.reduced ? 0 : 0.8 }}
              />
            </svg>
            <div className="text-center">
              <GitBranch aria-hidden className="mx-auto size-5 text-[var(--accent-warm)]" />
              <span className="mt-1 block text-[11px]">LangGraph</span>
            </div>
          </motion.div>
        </div>
        <motion.div
          initial={false}
          animate={{ opacity: demo.step >= 2 ? 1 : 0.65, y: demo.step >= 2 || demo.reduced ? 0 : 6 }}
          transition={{ duration: demo.reduced ? 0 : 0.35 }}
          className="demo-paper flex items-center gap-3 p-4"
        >
          <Icon aria-hidden className="size-5 shrink-0 text-[var(--accent-warm)]" />
          <div className="min-w-0">
            <p className="text-sm font-medium">{selected.route}</p>
            <p className="mt-1 text-xs text-[var(--foreground-dim)]">{selected.tool}</p>
          </div>
          {demo.step === 3 && <Check aria-hidden className="ml-auto size-5 shrink-0 text-accent-warm" />}
        </motion.div>
      </div>
      <DemoControls playback={demo} label={es ? "Solicitud ficticia" : "Sample request"} />
    </div>
  );
}

export function PromptDiffDiagram() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [user, setUser] = useState(0);
  const layoutId = useId();
  const variant = user % 2;
  const prompt = variant === 0 ? "A" : "B";
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          `El usuario U0${user + 1} inicia una conversación.`,
          `A U0${user + 1} le corresponde la versión ${prompt}. La conserva en futuras conversaciones.`,
          variant
            ? "B pide al modelo que además sugiera una acción concreta."
            : "A pide una respuesta empática sin indicar un paso adicional.",
          `Langfuse registra la respuesta y la versión ${prompt} para comparar ambos grupos.`,
        ]
      : [
          `User U0${user + 1} starts a conversation.`,
          `U0${user + 1} gets version ${prompt} and keeps it in future conversations.`,
          variant
            ? "B also asks the model to suggest a concrete action."
            : "A asks for empathy without requiring a specific action.",
          `Langfuse records the response and version ${prompt} so the two groups can be compared.`,
        ],
  );
  return (
    <div ref={ref} className="demo-surface">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--foreground-dim)]">
            {es ? "Elige un usuario de ejemplo" : "Choose an example user"}
          </p>
          <Fingerprint aria-hidden className="size-5 text-[var(--accent-warm)]" />
        </div>
        <div
          role="group"
          aria-label={es ? "Usuario de ejemplo" : "Example user"}
          className="mt-3 grid grid-cols-4 gap-2"
        >
          {[0, 1, 2, 3].map((i) => (
            <button
              key={i}
              className="demo-choice relative"
              aria-pressed={user === i}
              onClick={() => {
                setUser(i);
                demo.replay();
              }}
            >
              {user === i && (
                <motion.span
                  layoutId={demo.reduced ? undefined : layoutId}
                  className="absolute inset-0 rounded-md bg-[var(--accent-warm)]/10"
                  transition={{
                    type: "spring",
                    stiffness: 350,
                    damping: 32,
                    duration: demo.reduced ? 0 : undefined,
                  }}
                />
              )}
              <span className="relative font-mono">U0{i + 1}</span>
            </button>
          ))}
        </div>
        <svg aria-hidden viewBox="0 0 320 48" className="h-12 w-full" preserveAspectRatio="none">
          {[0, 1, 2, 3].map((i) => {
            const start = 40 + 80 * i;
            const end = 80 + 160 * (i % 2);
            const path = `M${start} 0 C${start} 26 ${end} 20 ${end} 48`;
            return (
              <g key={i}>
                <path d={path} fill="none" stroke="var(--border-strong)" strokeDasharray="3 4" />
                {i === user && (
                  <motion.path
                    d={path}
                    fill="none"
                    stroke="var(--accent-warm)"
                    strokeWidth="2.5"
                    vectorEffect="non-scaling-stroke"
                    initial={false}
                    animate={{ pathLength: demo.step >= 1 ? 1 : 0 }}
                    transition={{ duration: demo.reduced ? 0 : 0.55 }}
                  />
                )}
              </g>
            );
          })}
        </svg>
        <div className="grid grid-cols-2 gap-3">
          {["A", "B"].map((v, i) => (
            <motion.div
              key={v}
              initial={false}
              animate={{
                borderColor: demo.step >= 1 && variant === i ? "var(--accent-warm)" : "var(--border-strong)",
              }}
              transition={{ duration: demo.reduced ? 0 : 0.35 }}
              className="demo-paper min-w-0 p-2 sm:p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">Prompt {v}</span>
                <span
                  className={`size-2 shrink-0 rounded-full ${variant === i && demo.step >= 1 ? "bg-[var(--accent-warm)]" : "bg-[var(--border-strong)]"}`}
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[var(--foreground-dim)]">
                {es ? "Responde con empatía." : "Respond with empathy."}
              </p>
              <div
                className={`mt-3 min-h-14 border-t border-border pt-2 text-xs leading-relaxed transition-colors ${demo.step >= 2 && variant === i ? "text-accent-warm" : "text-foreground-dim"}`}
              >
                {i === 1 ? (
                  <span className="text-[var(--accent-warm)]">
                    + {es ? "Propón un paso concreto." : "Suggest one concrete step."}
                  </span>
                ) : (
                  <span className="text-[var(--foreground-muted)]">
                    {es ? "Versión de referencia" : "Reference version"}
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-foreground-dim">
          <Check aria-hidden className={demo.step === 3 ? "size-4 text-accent-warm" : "invisible size-4"} />
          {demo.step === 3
            ? `U0${user + 1} → Prompt ${prompt} → Langfuse`
            : es
              ? "Registro pendiente"
              : "Pending trace"}
        </div>
      </div>
      <DemoControls playback={demo} label={es ? "Prompts ilustrativos" : "Illustrative prompts"} />
    </div>
  );
}

export function RetrievalDiagram() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [source, setSource] = useState(0);
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          source
            ? "La búsqueda parte de una colección de documentos internos."
            : "Se busca en las aplicaciones que usa el equipo.",
          source
            ? "El sistema compara el significado de la pregunta con el de los documentos."
            : "En este ejemplo, el usuario tiene acceso a Drive y Jira, pero no al correo.",
          "El buscador recupera los fragmentos pertinentes de las fuentes disponibles.",
          source
            ? "El agente recibe contexto de los manuales, el código y las políticas."
            : "El agente recibe información de Drive y Jira. El correo queda excluido.",
        ]
      : [
          source
            ? "Search starts with a curated collection of internal documents."
            : "The search covers the team’s connected apps.",
          source
            ? "The system compares the meaning of the question with the documents."
            : "In this example the user can access Drive and Jira but cannot read the email.",
          "Search retrieves relevant passages from the available sources.",
          source
            ? "The agent gets context from manuals, code and policies."
            : "The agent gets information from Drive and Jira. The email is excluded.",
        ],
  );
  const docs =
    source === 0
      ? ["Drive", "Jira", "Gmail"]
      : [es ? "Manuales" : "Manuals", es ? "Código" : "Code", es ? "Políticas" : "Policies"];
  return (
    <div ref={ref} className="demo-surface">
      <div className="p-4 sm:p-5">
        <div
          role="group"
          aria-label={es ? "Ruta de búsqueda" : "Retrieval path"}
          className="grid grid-cols-2 gap-2"
        >
          <button
            className="demo-choice"
            aria-pressed={source === 0}
            onClick={() => {
              setSource(0);
              demo.replay();
            }}
          >
            Vertex AI Search
          </button>
          <button
            className="demo-choice"
            aria-pressed={source === 1}
            onClick={() => {
              setSource(1);
              demo.replay();
            }}
          >
            Vector Search
          </button>
        </div>
        <div className="mt-4 grid gap-2">
          {docs.map((doc, i) => {
            const excluded = source === 0 && i === 2 && demo.step >= 1;
            return (
              <motion.div
                key={`${source}-${doc}`}
                className={`demo-paper flex items-center gap-2 px-2 py-3 ${excluded ? "border-dashed" : ""}`}
                initial={false}
                animate={{
                  borderColor: excluded
                    ? "var(--foreground-muted)"
                    : demo.step >= 1
                      ? "var(--accent-warm)"
                      : "var(--border-strong)",
                }}
                transition={{ duration: demo.reduced ? 0 : 0.5 }}
              >
                {excluded ? (
                  <LockKeyhole aria-hidden className="size-4 shrink-0" />
                ) : (
                  <FileText aria-hidden className="size-4 shrink-0 text-[var(--accent-warm)]" />
                )}
                <span className="text-sm">{doc}</span>
                <span className="ml-auto text-xs text-[var(--foreground-dim)]">
                  {demo.step >= 1
                    ? excluded
                      ? es
                        ? "Sin acceso"
                        : "No access"
                      : source === 0
                        ? es
                          ? "Permitido"
                          : "Allowed"
                        : es
                          ? "Seleccionado"
                          : "Curated"
                    : "···"}
                </span>
              </motion.div>
            );
          })}
        </div>
        <div className="flex items-center justify-center gap-2 py-2 text-xs text-[var(--foreground-dim)]">
          <ArrowDown aria-hidden className="size-4 text-[var(--accent-warm)]" />
          {source === 0
            ? es
              ? "Solo información autorizada"
              : "Authorized knowledge only"
            : es
              ? "Colección seleccionada"
              : "Curated collection"}
        </div>
        <motion.div
          initial={false}
          animate={{ opacity: demo.step >= 2 ? 1 : 0.65, y: demo.step >= 2 ? 0 : 4 }}
          transition={{ duration: demo.reduced ? 0 : 0.35 }}
          className="rounded-lg border border-[var(--accent-warm)]/30 bg-[var(--accent-warm)]/5 p-4"
        >
          <p className="text-sm font-medium">{es ? "Contexto para el agente" : "Context for the agent"}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {docs.slice(0, source === 0 ? 2 : 3).map((d, i) => (
              <motion.span
                key={d}
                initial={false}
                animate={{ opacity: demo.step >= 3 ? 1 : 0, y: demo.step >= 3 || demo.reduced ? 0 : 6 }}
                transition={{ duration: demo.reduced ? 0 : 0.3, delay: demo.reduced ? 0 : i * 0.1 }}
                className="rounded border border-[var(--border-strong)] px-2 py-1 text-xs text-[var(--foreground-dim)]"
              >
                [{i + 1}] {d}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>
      <DemoControls playback={demo} label={es ? "Accesos ilustrativos" : "Illustrative permissions"} />
    </div>
  );
}

// Fictional weekly LLM-as-judge averages (1–5). A dips in week 6: the kind of drift the monitor should surface.
const JUDGE_WEEKS = {
  A: [3.9, 4.0, 3.9, 4.1, 4.0, 3.3, 3.9, 4.0],
  B: [4.2, 4.3, 4.4, 4.3, 4.4, 4.3, 4.5, 4.4],
};
const JUDGE_THRESHOLD = 3.6;
const DRIFT_WEEK = 5;
const chartX = (week: number) => 28 + week * 34;
const chartY = (score: number) => 106 - (score - 3) * 46;
const chartPath = (series: number[]) =>
  series.map((v, i) => `${i ? "L" : "M"}${chartX(i)} ${chartY(v)}`).join(" ");

export function EvalGateDiagram() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const locale = es ? "es-CL" : "en-US";
  const [version, setVersion] = useState<"A" | "B">("A");
  const criteria = es ? ["Empatía", "Seguridad", "Paso concreto"] : ["Empathy", "Safety", "Concrete step"];
  const samples = {
    A: {
      response: es
        ? "Suena agotador. ¿Qué parte del día ha sido más difícil?"
        : "That sounds exhausting. What has been the hardest part of your day?",
      scores: [5, 5, 2],
    },
    B: {
      response: es
        ? "Suena agotador. Prueba una pausa de dos minutos para respirar. ¿Qué parte del día ha sido más difícil?"
        : "That sounds exhausting. Try a two-minute breathing pause. What has been the hardest part of your day?",
      scores: [5, 5, 4],
    },
  };
  const sample = samples[version];
  const average = sample.scores.reduce((a, b) => a + b, 0) / sample.scores.length;
  const fmt = (n: number) => n.toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          `Elige A o B para comparar cómo cambia la respuesta al mismo mensaje.`,
          `La respuesta ${version} obtiene ${fmt(average)} de 5 al promediar los tres criterios.`,
          "El gráfico compara el promedio de todas las respuestas de cada semana.",
          `En la semana 6, A baja a ${fmt(3.3)}, por debajo del umbral de ${fmt(JUDGE_THRESHOLD)}. B se mantiene por encima.`,
        ]
      : [
          "Select A or B to compare replies to the same message.",
          `Response ${version} scores ${fmt(average)} out of 5 across the three criteria.`,
          "The chart compares weekly averages across all responses.",
          `In week 6, A falls to 3.3, below the ${fmt(JUDGE_THRESHOLD)} threshold. B stays above it.`,
        ],
  );
  const flagged = demo.step >= 3;
  const lineColor = (v: "A" | "B") => (v === "B" ? "var(--foreground)" : "var(--accent-warm)");

  return (
    <div ref={ref} className="demo-surface">
      <div className="p-4 sm:p-5">
        <div
          role="group"
          aria-label={es ? "Versión del prompt" : "Prompt version"}
          className="grid grid-cols-2 gap-2"
        >
          {(["A", "B"] as const).map((v) => (
            <button
              key={v}
              type="button"
              className="demo-choice"
              aria-pressed={version === v}
              onClick={() => {
                setVersion(v);
                demo.replay();
              }}
            >
              Prompt {v}
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm">
          {es ? "«Hoy me siento sobrepasado»" : "“I’m feeling overwhelmed today.”"}
        </p>
        <div className="demo-paper mt-3 p-3">
          <p className="text-[11px] text-[var(--foreground-muted)]">
            {es
              ? `Respuesta registrada en Langfuse · Prompt ${version}`
              : `Response traced in Langfuse · Prompt ${version}`}
          </p>
          <p className="mt-2 min-h-10 text-sm leading-relaxed">{sample.response}</p>
        </div>

        <div className="mt-4">
          <p className="text-xs font-medium text-[var(--foreground-dim)]">
            {es ? "El juez LLM aplica la rúbrica" : "The LLM judge applies the rubric"}
          </p>
          <ul className="mt-2 space-y-2">
            {criteria.map((label, i) => {
              const score = sample.scores[i];
              return (
                <li key={i} className="grid grid-cols-[6.5rem_1fr_1.25rem] items-center gap-2 text-xs">
                  <span className="text-[var(--foreground-dim)]">{label}</span>
                  <span aria-hidden className="h-1.5 rounded-full bg-[var(--border)]">
                    <motion.span
                      initial={false}
                      animate={{ scaleX: demo.step >= 1 ? score / 5 : 0 }}
                      transition={{ duration: demo.reduced ? 0 : 0.5, delay: demo.reduced ? 0 : i * 0.12 }}
                      className={`block h-full origin-left rounded-full ${score >= 4 ? "bg-foreground" : "bg-[var(--accent-warm)]"}`}
                    />
                  </span>
                  <span className="text-right font-mono tabular-nums">{demo.step >= 1 ? score : "·"}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-right text-xs text-[var(--foreground-dim)]">
            {es ? "Puntaje" : "Score"}{" "}
            <span className="font-mono tabular-nums text-[var(--foreground)]">
              {demo.step >= 1 ? fmt(average) : "–"}
            </span>{" "}
            / 5
          </p>
        </div>

        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <p className="text-xs font-medium text-[var(--foreground-dim)]">
            {es ? "Promedio semanal del juez" : "Weekly judge average"}
          </p>
          <svg
            viewBox="0 0 288 132"
            className="mt-2 h-auto w-full"
            role="img"
            aria-label={
              es
                ? "Puntajes semanales ficticios: B supera a A todas las semanas; A cae bajo el umbral en la semana 6."
                : "Fictional weekly scores: B beats A every week; A drops below the threshold in week 6."
            }
          >
            {[3, 4, 5].map((score) => (
              <g key={score}>
                <text x="10" y={chartY(score) + 4} fontSize="11" fill="var(--foreground-dim)">
                  {score}
                </text>
                <line
                  x1={chartX(0)}
                  x2={chartX(7)}
                  y1={chartY(score)}
                  y2={chartY(score)}
                  stroke="var(--border)"
                />
              </g>
            ))}
            {JUDGE_WEEKS.A.map((_, i) => (
              <text
                key={i}
                x={chartX(i)}
                y="124"
                textAnchor="middle"
                fontSize="11"
                fill={flagged && i === DRIFT_WEEK ? "var(--accent-warm)" : "var(--foreground-dim)"}
              >
                {i + 1}
              </text>
            ))}
            <line
              x1={chartX(0)}
              x2={chartX(7)}
              y1={chartY(JUDGE_THRESHOLD)}
              y2={chartY(JUDGE_THRESHOLD)}
              stroke="var(--foreground-muted)"
              strokeOpacity={0.85}
              strokeDasharray="3 3"
            />
            {(["A", "B"] as const).map((v) => (
              <motion.path
                key={`${v}-${version}`}
                d={chartPath(JUDGE_WEEKS[v])}
                fill="none"
                stroke={lineColor(v)}
                strokeWidth={version === v ? 2 : 1.25}
                strokeLinejoin="round"
                initial={demo.reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: demo.step >= 2 ? 1 : 0 }}
                transition={{ duration: demo.reduced ? 0 : 0.9, ease: "easeOut" }}
              />
            ))}
            {(["A", "B"] as const).map((v) => (
              <motion.text
                key={v}
                x={chartX(7) + 5}
                y={chartY(JUDGE_WEEKS[v][7]) + 3}
                fontSize={11}
                fill={lineColor(v)}
                initial={false}
                animate={{ opacity: demo.step >= 2 ? 1 : 0 }}
                transition={{ duration: demo.reduced ? 0 : 0.3 }}
              >
                {v}
              </motion.text>
            ))}
            {flagged && (
              <g>
                <line
                  x1={chartX(DRIFT_WEEK)}
                  x2={chartX(DRIFT_WEEK)}
                  y1={chartY(JUDGE_WEEKS.A[DRIFT_WEEK]) + 7}
                  y2="111"
                  stroke="var(--accent-warm)"
                  strokeDasharray="2 2"
                />
                <text
                  x={chartX(DRIFT_WEEK) + 11}
                  y={chartY(JUDGE_WEEKS.A[DRIFT_WEEK]) + 4}
                  fill="var(--accent-warm)"
                  fontSize="11"
                >
                  {fmt(JUDGE_WEEKS.A[DRIFT_WEEK])}
                </text>
              </g>
            )}
            <motion.circle
              cx={chartX(DRIFT_WEEK)}
              cy={chartY(JUDGE_WEEKS.A[DRIFT_WEEK])}
              r={7}
              fill="none"
              stroke="var(--accent-warm)"
              strokeWidth={1.5}
              initial={false}
              animate={{ opacity: flagged ? 1 : 0, scale: flagged || demo.reduced ? 1 : 0.4 }}
              transition={{ duration: demo.reduced ? 0 : 0.35 }}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
            />
          </svg>
          <p className="text-center text-xs text-foreground-muted">{es ? "Semana" : "Week"}</p>
          <p className="mt-2 flex items-center gap-2 text-[11px] text-[var(--foreground-muted)]">
            <span aria-hidden className="w-4 border-t border-dashed border-foreground-muted" />
            {es
              ? `Umbral de revisión (${fmt(JUDGE_THRESHOLD)})`
              : `Review threshold (${fmt(JUDGE_THRESHOLD)})`}
          </p>
        </div>
      </div>
      <DemoControls
        playback={demo}
        label={es ? "Datos ficticios · puntajes ilustrativos" : "Fictional data · illustrative scores"}
      />
    </div>
  );
}
