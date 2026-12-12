"use client";

import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/lib/Language";
import { DemoControls, useDemoPlayback } from "./primitives/DemoPlayback";

export function TransferDiagram() {
  const es = useLanguage().lang === "es";
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          "El modelo A aprende a clasificar «Lina vive en Lima» como verdadero. Lina es una persona ficticia.",
          "Con otros nombres se aprendió a traducir señales entre los modelos. Esa misma transformación se aplica a «Lina».",
          "B ordena 32 ciudades sin haber aprendido dónde vive Lina. Aquí acierta. En el estudio, la tasa de acierto fue del 16 al 25 %.",
        ]
      : [
          "Model A learns to classify “Lina lives in Lima” as true. Lina is a fictional person.",
          "A linear map fitted on other names converts the internal signal for “Lina” into a form model B can use.",
          "Without training on this fact, B ranks 32 cities. This example is a hit. In the study the hit rate was 16–25%.",
        ],
  );
  const stages = es
    ? [
        ["Modelo A", "Lina vive en Lima", "Verdadero"],
        ["Transferencia", "Señal de «Lina»", "De A a B"],
        ["Modelo B", "¿Dónde vive Lina?", "Lima · 1.ª de 32"],
      ]
    : [
        ["Model A", "Lina lives in Lima", "True"],
        ["Transfer", "Signal for “Lina”", "From A to B"],
        ["Model B", "Where does Lina live?", "Lima · 1st of 32"],
      ];

  return (
    <div ref={ref} className="demo-surface">
      <ol className="flex flex-col items-stretch p-3 @min-[570px]:flex-row @min-[570px]:p-5">
        {stages.map(([name, question, answer], i) => (
          <li
            key={name}
            className="flex min-w-0 flex-col items-center @min-[570px]:flex-row @min-[570px]:grow @min-[570px]:basis-0"
          >
            {i > 0 && (
              <ArrowRight
                aria-hidden
                className={`mx-1 size-5 shrink-0 rotate-90 transition-colors @min-[570px]:rotate-0 ${demo.step >= i ? "text-accent-warm" : "text-foreground-muted"}`}
              />
            )}
            <button
              type="button"
              aria-pressed={demo.step === i}
              onClick={() => demo.seek(i)}
              className="grid h-full w-full content-center gap-1 rounded-lg border border-transparent px-1 py-2 text-sm transition-colors hover:bg-surface aria-pressed:border-accent-warm aria-pressed:bg-surface"
            >
              <span className="text-xs font-medium text-foreground-muted">
                {i + 1} · {name}
              </span>
              <span className="font-medium">{question}</span>
              {i === 1 && <Signal active={demo.step >= i} />}
              {i === 2 && <Ranking active={demo.step >= i} />}
              <span className={`font-medium text-accent-warm ${demo.step < i ? "invisible" : ""}`}>
                {answer}
              </span>
            </button>
          </li>
        ))}
      </ol>
      <DemoControls
        playback={demo}
        label={es ? "Ejemplo ficticio de un acierto" : "Illustrative example of a hit"}
      />
    </div>
  );
}

function Signal({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 100 24" aria-hidden className="mx-auto h-6 text-foreground-dim">
      {[10, 17, 7, 21, 14, 8, 20, 12, 11, 16, 21, 9].map((height, i) => (
        <rect
          key={i}
          x={i * 6 + (i < 6 ? 0 : 29)}
          y={12 - height / 2}
          width="4"
          height={height}
          rx="1"
          className={`transition-colors duration-500 ${i >= 6 && active ? "fill-accent-warm" : "fill-current"}`}
        />
      ))}
      <path d="M41 12h16m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function Ranking({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 96 24" aria-hidden className="mx-auto h-6">
      {Array.from({ length: 32 }, (_, i) => (
        <circle
          key={i}
          cx={3 + (i % 16) * 6}
          cy={i < 16 ? 8 : 16}
          r={active && i === 0 ? 3 : 2}
          className={active && i === 0 ? "fill-accent-warm" : "fill-foreground-muted/60"}
        />
      ))}
    </svg>
  );
}
