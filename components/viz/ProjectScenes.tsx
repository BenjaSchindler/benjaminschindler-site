"use client";

import { motion } from "framer-motion";
import {
  Camera,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Fingerprint,
  Layers,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import { VehicleIllustration } from "./VehicleIllustration";
import { useLanguage } from "@/lib/Language";
import { DemoControls, useDemoPlayback } from "./primitives/DemoPlayback";

export function VehicleScene() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          "La tasación comienza con las fotos de un auto usado.",
          "En este ejemplo, el agente revisa las ruedas, los vidrios y la carrocería en las fotos.",
          "Cinco agentes investigan precios, fiabilidad, llamados a revisión, costos y modelos similares.",
          "Un supervisor contrasta los datos de mercado con la inspección visual.",
          "El informe explica cuánto vale el auto y qué datos respaldan la estimación.",
        ]
      : [
          "The valuation starts with photos of a used car.",
          "In this example, the agent checks the wheels, glass and bodywork in the photos.",
          "Five agents research prices, reliability, recalls, ownership costs and similar models.",
          "A supervisor compares the market data with the visual inspection.",
          "The report explains how much the car is worth and what supports that estimate.",
        ],
  );
  const stages = es
    ? [
        "Fotos del vehículo",
        "Inspección visual",
        "Análisis de mercado",
        "Revisión del supervisor",
        "Informe de tasación · PDF",
      ]
    : [
        "Vehicle photos",
        "Visual inspection",
        "Market research",
        "Supervisor review",
        "Valuation report · PDF",
      ];
  const StatusIcon = [Camera, ScanLine, Layers, ClipboardCheck, FileCheck2][demo.step];

  return (
    <div ref={ref} className="demo-surface">
      <div className="p-4 sm:p-5">
        <VehicleIllustration
          inspecting={demo.step === 1}
          reduced={demo.reduced}
          label={
            es
              ? "Auto de perfil para la inspección de MiAutoCheck"
              : "Side view of a car for the MiAutoCheck inspection"
          }
        />
        <div className="mt-2 flex min-h-12 items-center gap-2 text-sm font-medium">
          <StatusIcon className="size-5 shrink-0 text-accent-warm" aria-hidden />
          {stages[demo.step]}
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {stages.map((name, i) => (
            <span
              key={name}
              className={`h-0.5 flex-1 rounded-full transition-colors ${demo.step >= i ? "bg-accent-warm" : "bg-border-strong"}`}
            />
          ))}
        </div>
      </div>
      <DemoControls
        playback={demo}
        label={es ? "Flujo ilustrativo · sin tasación real" : "Illustrative flow · no real valuation"}
      />
    </div>
  );
}

export function WellbeingScene() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          "El mensaje de ejemplo incluye una dirección de correo.",
          "El sistema oculta el correo y comprueba si el mensaje contiene señales de crisis.",
          "El usuario conserva la misma versión del prompt en cada interacción.",
          "El modelo genera una respuesta con esa versión.",
          "Langfuse registra la respuesta y su evaluación para comparar versiones.",
        ]
      : [
          "The sample message contains an email address.",
          "The system masks the email and checks the message for signs of crisis.",
          "The user keeps the same prompt version across interactions.",
          "The model writes a response using that version.",
          "Langfuse records the response and its evaluation for comparison.",
        ],
  );
  return (
    <div ref={ref} className="demo-surface">
      <div className="p-4 sm:p-5">
        <div className="rounded-xl rounded-br-sm border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3">
          <p className="text-xs text-[var(--foreground-muted)]">
            {es ? "Mensaje ficticio" : "Fictional message"}
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            {es ? "Hoy me siento sobrepasado." : "I'm feeling overwhelmed today."}
          </p>
          <p className="mt-2 break-words font-mono text-xs text-[var(--foreground-muted)]">
            <motion.span
              key={demo.step >= 1 ? "hidden" : "raw"}
              initial={demo.reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {demo.step >= 1 ? "[EMAIL]" : "persona@example.com"}
            </motion.span>
          </p>
        </div>
        <div className="relative my-4 space-y-3 border-l border-[var(--border-strong)] pl-4">
          {[
            {
              icon: ShieldCheck,
              label: es ? "Datos personales y detección de crisis" : "Personal data and crisis detection",
            },
            {
              icon: Fingerprint,
              label: es ? "Versión del prompt por usuario" : "Prompt version assigned per user",
            },
            {
              icon: FileText,
              label: es ? "Respuesta y evaluación en Langfuse" : "Response and evaluation in Langfuse",
            },
          ].map(({ icon: Icon, label }, i) => (
            <motion.div
              key={i}
              initial={false}
              animate={{
                opacity: demo.step >= [1, 2, 4][i] ? 1 : 0.65,
                x: demo.step >= [1, 2, 4][i] || demo.reduced ? 0 : 4,
              }}
              transition={{ duration: demo.reduced ? 0 : 0.3 }}
              className="flex items-center gap-2 text-xs leading-relaxed"
            >
              <Icon aria-hidden className="size-4 shrink-0 text-[var(--accent-warm)]" />
              <span>{label}</span>
            </motion.div>
          ))}
        </div>
        <motion.div
          initial={false}
          animate={{ opacity: demo.step >= 3 ? 1 : 0.65, y: demo.step >= 3 || demo.reduced ? 0 : 6 }}
          transition={{ duration: demo.reduced ? 0 : 0.4 }}
          className="min-h-24 rounded-xl rounded-bl-sm border border-[var(--accent-warm)]/30 bg-[var(--accent-warm)]/5 px-4 py-3"
        >
          <p className="text-xs text-[var(--accent-warm)]">
            {es ? "Ejemplo de respuesta" : "Example response"}
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            {es
              ? "Suena agotador. ¿Qué parte del día ha sido más difícil?"
              : "That sounds exhausting. What has been the hardest part of your day?"}
          </p>
        </motion.div>
      </div>
      <DemoControls
        playback={demo}
        label={es ? "Conversación ficticia · no es un caso real" : "Fictional conversation · not a real case"}
      />
    </div>
  );
}
