"use client";

import { motion } from "framer-motion";
import { buildThesisScatter } from "@/lib/synthetic";
import { useLanguage } from "@/lib/Language";
import { DemoControls, useDemoPlayback } from "./primitives/DemoPlayback";
import { ThesisResultsBars } from "./ThesisResultsBars";

const { anchors, smote, candidates, cutoff } = buildThesisScatter();
const results = [null, "smote", null, "binary-filter", "soft-weighting"] as const;
const ink = "var(--foreground)";
const orange = "var(--sun)";

export function ThesisScatter() {
  const es = useLanguage().lang === "es";
  const names = es
    ? ["Originales", "SMOTE", "Generación", "Filtro", "Ponderación"]
    : ["Originals", "SMOTE", "Generation", "Filter", "Weighting"];
  const [ref, demo] = useDemoPlayback(
    es
      ? [
          "Cada círculo representa un texto de la misma categoría. Los textos con significados parecidos quedan cerca.",
          "SMOTE crea puntos entre pares de ejemplos existentes. Los cuadrados muestran dónde quedan.",
          "Como alternativa, un modelo de lenguaje escribe nuevos textos. Algunos quedan lejos de todos los originales.",
          "Cada línea une un candidato con su original más cercano. Conservamos los diez con menor distancia y descartamos el resto.",
          "Los triángulos más grandes influyen más en el entrenamiento porque están más cerca de un original.",
        ]
      : [
          "Each circle represents a text in the same category. Texts with similar meanings sit close together.",
          "SMOTE adds points between pairs of existing examples. The squares show where they land.",
          "Another approach is to have a language model write new texts. Some land far from every original.",
          "Each line connects a candidate to its nearest original. We keep the ten shortest connections and discard the rest.",
          "Larger triangles have more influence on training because they are closer to an original.",
        ],
  );
  const { step, reduced } = demo;
  const reveal = (i: number) => ({
    initial: reduced ? (false as const) : { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: reduced ? 0 : 0.3, delay: reduced ? 0 : i * 0.03 },
  });

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
      <div ref={ref} className="demo-surface">
        <div className="p-4 sm:p-5">
          <h4 className="text-base font-medium">
            {es ? "¿Qué ejemplos sirven para entrenar?" : "Which examples should we train on?"}
          </h4>
          <div role="group" aria-label={es ? "Etapas" : "Steps"} className="mt-3 flex flex-wrap gap-1.5">
            {names.map((name, i) => (
              <button
                key={name}
                type="button"
                aria-pressed={step === i}
                className="demo-choice"
                onClick={() => demo.seek(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <svg
            viewBox="0 0 400 240"
            className="mx-auto my-2 w-full max-w-[34rem]"
            role="img"
            aria-label={demo.captions[step]}
          >
            {step === 1 &&
              smote.map(({ x1, y1, x2, y2, x, y }, i) => (
                <g key={i}>
                  <motion.line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={ink}
                    initial={reduced ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduced ? 0 : 0.45 }}
                  />
                  <motion.rect {...reveal(i + 8)} x={x - 5} y={y - 5} width="10" height="10" fill={ink} />
                </g>
              ))}
            {step >= 2 &&
              candidates.map(({ x, y, weight, nearest }, i) => {
                if (step === 4 && !weight) return null;
                const rejected = step === 3 && !weight;
                return (
                  <g key={i}>
                    {step >= 3 && (
                      <motion.line
                        x1={x}
                        y1={y}
                        x2={nearest[0]}
                        y2={nearest[1]}
                        stroke={rejected ? "var(--foreground-muted)" : ink}
                        strokeDasharray={rejected ? "3 4" : undefined}
                        strokeWidth={rejected ? 1 : 1.6}
                        {...reveal(i)}
                      />
                    )}
                    <g transform={`translate(${x} ${y})`}>
                      {rejected ? (
                        <motion.path
                          {...reveal(i)}
                          d="M-4 -4L4 4M-4 4L4 -4"
                          stroke="var(--foreground-dim)"
                          strokeWidth="2"
                        />
                      ) : (
                        <motion.path
                          d="M0 -7L6 4H-6Z"
                          fill={ink}
                          initial={reduced ? false : { opacity: 0 }}
                          animate={{ opacity: 1, scale: step === 4 ? 0.45 + weight : 1 }}
                          transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : i * 0.025 }}
                        />
                      )}
                    </g>
                  </g>
                );
              })}
            {anchors.map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r="6"
                fill={orange}
                stroke="var(--background)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
          <ul className="flex min-h-10 flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px] text-foreground-dim">
            <li>
              <span aria-hidden className="text-accent-warm">
                ●
              </span>{" "}
              {anchors.length} {es ? "originales" : "originals"}
            </li>
            {step === 1 && (
              <li>
                <span aria-hidden className="text-foreground">
                  ■
                </span>{" "}
                {smote.length} SMOTE
              </li>
            )}
            {step === 2 && (
              <li>
                <span aria-hidden className="text-foreground">
                  ▲
                </span>{" "}
                {candidates.length} {es ? "candidatos" : "candidates"}
              </li>
            )}
            {step >= 3 && (
              <li>
                <span aria-hidden className="text-foreground">
                  ▲
                </span>{" "}
                {cutoff} {es ? "conservados" : "kept"}
              </li>
            )}
            {step === 3 && (
              <li>
                × {candidates.length - cutoff} {es ? "descartados" : "discarded"}
              </li>
            )}
          </ul>
        </div>
        <DemoControls playback={demo} label={es ? "Ejemplo con puntos simulados" : "Simulated examples"} />
      </div>
      <ThesisResultsBars highlightId={results[step]} />
    </div>
  );
}
