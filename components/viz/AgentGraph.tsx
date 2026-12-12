"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, Check, GitBranch } from "lucide-react";
import { motion } from "framer-motion";
import { DemoControls, useDemoPlayback } from "./primitives/DemoPlayback";
import { useLanguage } from "@/lib/Language";
import { useData } from "@/lib/data";
import { OneClinikScene } from "./OneClinikScene";
import { WebAgentScene } from "./WebAgentScene";
import type { Doctor911Tab } from "@/lib/agent/targets";

export function AgentGraph({
  channel,
  onChannelChange,
}: {
  channel: Doctor911Tab;
  onChannelChange: (tab: Doctor911Tab) => void;
}) {
  const { lang } = useLanguage();
  const es = lang === "es";
  const { experience } = useData();
  const oneclinik = experience
    .find((exp) => exp.company === "Doctor911")
    ?.systems?.find((system) => system.id === "oneclinik");
  const channels: { id: Doctor911Tab; label: string }[] = [
    { id: "oneclinik", label: "OneClinik" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "web", label: es ? "Agente web" : "Web agent" },
    { id: "internal", label: es ? "Agente interno" : "Internal agent" },
  ];
  return (
    <figure className="min-w-0 space-y-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label={es ? "Sistema" : "System"}
          className="grid w-full grid-cols-2 gap-1 rounded-lg bg-background p-1 sm:flex sm:w-auto sm:flex-wrap"
        >
          {channels.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => onChannelChange(id)}
              aria-pressed={channel === id}
              className={`min-h-10 rounded-md px-3 text-xs font-medium transition-colors ${channel === id ? "bg-accent-warm/10 text-accent-warm ring-1 ring-inset ring-accent-warm" : "text-[var(--foreground-dim)] hover:bg-[var(--surface-raised)]"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </figcaption>
      {channel === "oneclinik" ? (
        oneclinik && (
          <div className="space-y-4">
            <div>
              <p className="text-sm font-medium">{oneclinik.tagline}</p>
              <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-[var(--foreground-dim)]">
                {oneclinik.description}
              </p>
            </div>
            <OneClinikScene />
            <p className="text-xs text-[var(--foreground-dim)]">{oneclinik.highlights[2]}</p>
            <ul className="flex flex-wrap gap-2 text-xs text-[var(--foreground-muted)]">
              {oneclinik.stack.map((tech) => (
                <li key={tech} className="rounded border border-[var(--border)] px-2 py-1">
                  {tech}
                </li>
              ))}
            </ul>
          </div>
        )
      ) : channel === "web" ? (
        <WebAgentScene />
      ) : channel === "internal" ? (
        <InternalFlow es={es} />
      ) : (
        <RoutingScene es={es} />
      )}
    </figure>
  );
}

type Point = { x: number; y: number };
type RouteGeometry = {
  width: number;
  height: number;
  incoming: string[];
  agents: Point[];
  orchestratorOut: Point;
};

/** Measures where each message, the orchestrator and each agent sit, so the SVG edges connect the real boxes at any width. */
function useRouteGeometry() {
  const gridRef = useRef<HTMLDivElement>(null);
  const orchestratorRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const agentRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [geometry, setGeometry] = useState<RouteGeometry | null>(null);

  useEffect(() => {
    const grid = gridRef.current;
    const orchestrator = orchestratorRef.current;
    if (!grid || !orchestrator) return;
    const measure = () => {
      const box = grid.getBoundingClientRect();
      const edge = (el: Element | null, side: "left" | "right"): Point => {
        const r = el?.getBoundingClientRect() ?? box;
        return { x: (side === "left" ? r.left : r.right) - box.left, y: r.top + r.height / 2 - box.top };
      };
      const hub = orchestrator.getBoundingClientRect();
      const messages = messageRefs.current.map((el) => el?.getBoundingClientRect() ?? box);
      // In the two-row layout the gap between the buttons is the only clear
      // path from the top row. Join the hub from above, clear of its outputs.
      const stacked = messages[0].right > hub.left;
      const incoming = messages.map((r, i) => {
        if (!stacked) return curve(edge(messageRefs.current[i], "right"), edge(orchestrator, "left"));
        const center = (messages[0].right + messages[1].left) / 2 - box.left;
        const start =
          i < 2
            ? `M${(i === 0 ? r.right : r.left) - box.left} ${r.top + r.height / 2 - box.top} H${center}`
            : `M${r.left + r.width / 2 - box.left} ${r.bottom - box.top}`;
        return `${start} V${messages[3].bottom - box.top + 12} H${hub.left + hub.width / 2 - box.left} V${hub.top - box.top}`;
      });
      setGeometry({
        width: box.width,
        height: box.height,
        incoming,
        agents: agentRefs.current.map((el) => edge(el, "left")),
        orchestratorOut: edge(orchestrator, "right"),
      });
    };
    const observer = new ResizeObserver(measure);
    [grid, orchestrator, ...messageRefs.current, ...agentRefs.current].forEach(
      (el) => el && observer.observe(el),
    );
    return () => observer.disconnect();
  }, []);

  return { gridRef, orchestratorRef, messageRefs, agentRefs, geometry };
}

const curve = (a: Point, b: Point) => {
  const mid = (a.x + b.x) / 2;
  return `M${a.x} ${a.y} C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;
};

function RoutingScene({ es }: { es: boolean }) {
  const [choice, setChoice] = useState(0);
  const { gridRef, orchestratorRef, messageRefs, agentRefs, geometry } = useRouteGeometry();
  const agents = es
    ? [
        { name: "Bienvenida", task: "Búsqueda y recomendaciones", tools: ["RAG", "Recomendador"] },
        { name: "Comercio", task: "Carrito y pagos", tools: ["Transbank", "Meta Flows", "Supabase"] },
        { name: "Soporte", task: "Pedidos y documentos", tools: ["Supabase"] },
        { name: "Pedido asíncrono", task: "Coordinación de atención", tools: ["Meta Flows", "Supabase"] },
      ]
    : [
        { name: "Welcome", task: "Search and recommendations", tools: ["RAG", "Recommender"] },
        { name: "Commerce", task: "Cart and payments", tools: ["Transbank", "Meta Flows", "Supabase"] },
        { name: "Support", task: "Orders and documents", tools: ["Supabase"] },
        { name: "Async order", task: "Care coordination", tools: ["Meta Flows", "Supabase"] },
      ];
  // Listed in a different order from the agents, so each route has to be worked out rather than read across.
  const routes = es
    ? [
        {
          message: "Quiero pagar mi pedido",
          intent: "pago",
          agent: 1,
          outcome: "Enlace de pago con Transbank",
        },
        {
          message: "Busco un examen de tiroides",
          intent: "búsqueda",
          agent: 0,
          outcome: "Opciones del catálogo y recomendaciones",
        },
        {
          message: "¿En qué va mi pedido?",
          intent: "estado del pedido",
          agent: 2,
          outcome: "Estado del pedido y sus documentos",
        },
        {
          message: "Necesito coordinar mi atención",
          intent: "coordinación",
          agent: 3,
          outcome: "Formulario de Meta Flows para coordinar",
        },
      ]
    : [
        {
          message: "I'd like to pay for my order",
          intent: "payment",
          agent: 1,
          outcome: "Transbank payment link",
        },
        {
          message: "I'm looking for a thyroid test",
          intent: "search",
          agent: 0,
          outcome: "Catalog options and recommendations",
        },
        {
          message: "What's the status of my order?",
          intent: "order status",
          agent: 2,
          outcome: "Order status and documents",
        },
        {
          message: "I need to arrange my appointment",
          intent: "coordination",
          agent: 3,
          outcome: "Meta Flows form to arrange care",
        },
      ];
  const route = routes[choice];
  const agent = agents[route.agent];
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          `El paciente escribe «${route.message}».`,
          `LangGraph identifica el motivo del mensaje (${route.intent}).`,
          `${agent.name} se encarga de la solicitud.`,
          `${route.outcome}.`,
        ]
      : [
          `The patient writes “${route.message}”.`,
          `LangGraph identifies the intent (${route.intent}).`,
          `The ${agent.name.toLowerCase()} agent handles this request.`,
          `${route.outcome}.`,
        ],
  );
  const draw = demo.reduced ? 0 : 0.6;
  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-medium">
          {es ? "Un punto de entrada, cuatro agentes" : "One entry point, four agents"}
        </p>
        <p className="mt-2 max-w-3xl text-[13px] leading-relaxed text-[var(--foreground-dim)]">
          {es
            ? "LangGraph clasifica cada mensaje de WhatsApp y lo deriva al agente que corresponde. Tres de los agentes usan Supabase."
            : "LangGraph classifies each WhatsApp message and hands it to the right agent. Three agents use Supabase."}
        </p>
      </div>
      <div ref={ref} className="demo-surface">
        <div className="p-2.5 min-[370px]:p-4 sm:p-6">
          <p className="text-xs text-[var(--foreground-dim)]">
            {es
              ? "Elige un mensaje y sigue la línea naranja hasta el agente que responde."
              : "Choose a message and follow the orange line to the agent that responds."}
          </p>
          <div
            ref={gridRef}
            className="relative mt-4 grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 gap-y-6 md:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1.1fr)] md:gap-x-16"
          >
            {geometry && (
              <svg
                aria-hidden
                className="pointer-events-none absolute inset-0 overflow-visible"
                width={geometry.width}
                height={geometry.height}
                viewBox={`0 0 ${geometry.width} ${geometry.height}`}
              >
                {geometry.incoming.map((path, i) => (
                  <path
                    key={`in-${i}`}
                    d={path}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeDasharray="2 4"
                  />
                ))}
                {geometry.agents.map((a, i) => (
                  <path
                    key={`out-${i}`}
                    d={curve(geometry.orchestratorOut, a)}
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeDasharray="2 4"
                  />
                ))}
                <motion.path
                  key={`in-active-${choice}`}
                  d={geometry.incoming[choice]}
                  fill="none"
                  stroke="var(--accent-warm)"
                  strokeWidth={2}
                  initial={demo.reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: demo.step >= 1 ? 1 : 0 }}
                  transition={{ duration: draw }}
                />
                <motion.path
                  key={`out-active-${choice}`}
                  d={curve(geometry.orchestratorOut, geometry.agents[route.agent])}
                  fill="none"
                  stroke="var(--accent-warm)"
                  strokeWidth={2}
                  initial={demo.reduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: demo.step >= 2 ? 1 : 0 }}
                  transition={{ duration: draw }}
                />
                {demo.step >= 2 && (
                  <path
                    d="M-8 -4L-1 0L-8 4"
                    fill="none"
                    stroke="var(--accent-warm)"
                    strokeWidth="2"
                    transform={`translate(${geometry.agents[route.agent].x} ${geometry.agents[route.agent].y})`}
                  />
                )}
              </svg>
            )}

            <div
              role="group"
              aria-label={es ? "Mensaje de ejemplo" : "Example message"}
              className="col-span-2 grid grid-cols-2 gap-2 md:col-span-1 md:grid-cols-1 md:content-center md:gap-3"
            >
              {routes.map((r, i) => (
                <button
                  key={i}
                  ref={(el) => {
                    messageRefs.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={choice === i}
                  onClick={() => {
                    setChoice(i);
                    demo.replay();
                  }}
                  className="demo-choice relative !rounded-xl !rounded-bl-sm text-left [overflow-wrap:anywhere]"
                >
                  {r.message}
                </button>
              ))}
            </div>

            <div className="relative flex flex-col items-center justify-center gap-2 self-center">
              <motion.div
                ref={orchestratorRef}
                initial={false}
                animate={{ borderColor: demo.step >= 1 ? "var(--accent-warm)" : "var(--border-strong)" }}
                transition={{ duration: demo.reduced ? 0 : 0.3 }}
                className={`flex size-16 flex-col items-center justify-center rounded-full border bg-[var(--background)] transition-colors md:size-24 ${demo.step >= 1 ? "border-[var(--accent-warm)]/70" : "border-[var(--border-strong)]"}`}
              >
                <GitBranch aria-hidden className="size-5 text-[var(--accent-warm)]" />
                <span className="mt-1 text-[10px] font-medium md:text-[11px]">LangGraph</span>
              </motion.div>
              <p
                className="min-h-10 text-center text-[11px] leading-snug text-[var(--foreground-dim)]"
                aria-live="polite"
              >
                {demo.step >= 1 ? (
                  <>
                    <span className="block text-[var(--foreground-muted)]">
                      {es ? "intención" : "intent"}
                    </span>
                    <span className="text-[var(--accent-warm)]">{route.intent}</span>
                  </>
                ) : es ? (
                  "leyendo…"
                ) : (
                  "reading…"
                )}
              </p>
            </div>

            <ol className="grid min-w-0 grid-cols-1 gap-2" aria-label={es ? "Agentes" : "Agents"}>
              {agents.map((agent, i) => {
                const active = route.agent === i && demo.step >= 2;
                return (
                  <li
                    key={i}
                    ref={(el) => {
                      agentRefs.current[i] = el;
                    }}
                    aria-current={active ? "true" : undefined}
                    className={`relative min-w-0 [overflow-wrap:anywhere] rounded-lg border bg-[var(--surface)] px-2.5 py-2.5 md:px-3 transition-colors duration-300 ${active ? "border-[var(--accent-warm)]/70" : "border-[var(--border)]"}`}
                  >
                    <p className="text-sm font-medium">{agent.name}</p>
                    <p className="mt-0.5 text-xs text-[var(--foreground-dim)]">{agent.task}</p>
                    <ul className="mt-2 flex flex-wrap gap-1">
                      {agent.tools.map((tool) => (
                        <li
                          key={tool}
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] transition-colors duration-300 ${active && demo.step >= 3 ? "border-[var(--accent-warm)]/50 text-[var(--accent-warm)]" : "border-[var(--border)] text-[var(--foreground-muted)]"}`}
                        >
                          {tool}
                        </li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
        <DemoControls
          playback={demo}
          label={es ? "Ruta ilustrativa · mensajes ficticios" : "Illustrative route · fictional messages"}
        />
      </div>
    </div>
  );
}

function InternalFlow({ es }: { es: boolean }) {
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          "Una persona del equipo pregunta qué falta para cerrar un ticket de Asana.",
          "El servicio comprueba qué documentos puede consultar esa persona.",
          "El buscador recupera instrucciones y antecedentes del ticket.",
          "El agente cruza las instrucciones con las tareas pendientes.",
          "El equipo recibe un resumen y puede actualizar el ticket mediante MCP.",
        ]
      : [
          "A team member asks what remains to be done before closing an Asana ticket.",
          "The service checks which documents this person can access.",
          "Search retrieves instructions and background on the ticket.",
          "The agent compares the instructions with outstanding tasks.",
          "The team gets a summary and can update the ticket via MCP.",
        ],
  );
  const steps = es
    ? [
        ["Consulta", "Equipo interno"],
        ["Permisos", "Acceso del usuario"],
        ["RAG", "Buscar información"],
        ["Agente", "Preparar respuesta"],
        ["Respuesta / acción", "Herramientas vía MCP"],
      ]
    : [
        ["Request", "Internal team"],
        ["Permissions", "User access"],
        ["RAG", "Retrieve knowledge"],
        ["Agent", "Prepare response"],
        ["Answer / action", "Tools via MCP"],
      ];
  return (
    <div ref={ref} className="demo-surface">
      <div className="space-y-6 p-5 sm:p-6">
        <ol className="grid gap-3 lg:grid-cols-5">
          {steps.map(([label, detail], i) => (
            <li key={label} className="relative">
              {i > 0 && (
                <ArrowDown aria-hidden className="mx-auto mb-3 size-4 text-[var(--accent-warm)] lg:hidden" />
              )}
              <motion.div
                initial={false}
                animate={{ y: demo.step === i && !demo.reduced ? -4 : 0, opacity: demo.step >= i ? 1 : 0.65 }}
                transition={{ duration: demo.reduced ? 0 : 0.3 }}
                className={`demo-paper p-3 max-lg:flex max-lg:items-center max-lg:gap-2 lg:h-full ${demo.step === i ? "!border-[var(--accent-warm)]/60" : ""}`}
              >
                <span className="flex h-5 items-center text-xs tabular-nums text-[var(--accent-warm)]">
                  {demo.step > i ? <Check aria-hidden className="size-4" /> : `0${i + 1}`}
                </span>
                <p className="text-sm font-medium lg:mt-2">{label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--foreground-dim)]">{detail}</p>
              </motion.div>
            </li>
          ))}
        </ol>
        <div className="demo-rail">
          <motion.div
            className="demo-rail-fill"
            initial={false}
            animate={{ scaleX: (demo.step + 1) / 5 }}
            transition={{ duration: demo.reduced ? 0 : 0.6 }}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3 text-sm">
          <p>
            <span className="block font-medium">Vertex AI Search</span>
            <span className="mt-1 block text-[var(--foreground-dim)]">Drive · Gmail · Jira</span>
          </p>
          <p>
            <span className="block font-medium">Vector Search</span>
            <span className="mt-1 block text-[var(--foreground-dim)]">
              {es ? "Manuales, código y políticas" : "Manuals, code and policies"}
            </span>
          </p>
          <p>
            <span className="block font-medium">MCP</span>
            <span className="mt-1 block text-[var(--foreground-dim)]">
              {es ? "Herramientas internas y tickets en Asana" : "Internal tools and Asana tickets"}
            </span>
          </p>
        </div>
      </div>
      <DemoControls playback={demo} label={es ? "Ejemplo de uso interno" : "Internal use example"} />
    </div>
  );
}
