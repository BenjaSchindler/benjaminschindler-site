"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useLanguage } from "@/lib/Language";
import { usePrefersReducedMotion } from "./useInView";

/** Mounted only after the user opens a diagram. Advance once while visible. */
export function useDemoPlayback(captions: string[]) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.4 });
  const reduced = usePrefersReducedMotion();
  const last = captions.length - 1;
  const [position, setPosition] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const [running, setRunning] = useState(true);
  const step = position ?? (reduced ? last : 0);
  const playing = running && step < last && !reduced;
  const delay = Math.max(3200, captions[step].split(/\s+/).length * 300 + 600);

  useEffect(() => {
    if (!visible || !playing) return;
    const timer = window.setTimeout(() => setPosition(step + 1), delay);
    return () => window.clearTimeout(timer);
  }, [visible, playing, step, delay, run]);

  function seek(index: number) {
    setPosition(Math.max(0, Math.min(last, index)));
    setRunning(false);
  }

  function replay() {
    setRun((n) => n + 1);
    setPosition(reduced ? last : 0);
    setRunning(!reduced);
  }

  return [
    ref,
    {
      reduced,
      step,
      captions,
      playing,
      seek,
      replay,
      toggle: () => (step === last ? replay() : setRunning(!running)),
    },
  ] as const;
}

export type Playback = ReturnType<typeof useDemoPlayback>[1];

export function DemoControls({ playback, label }: { playback: Playback; label: string }) {
  const { lang } = useLanguage();
  const es = lang === "es";
  const { step, captions, reduced, playing, seek, toggle } = playback;
  const finished = step === captions.length - 1;
  const PlayIcon = finished ? RotateCcw : playing ? Pause : Play;
  const action = finished
    ? es
      ? "Repetir animación"
      : "Replay animation"
    : playing
      ? es
        ? "Pausar animación"
        : "Pause animation"
      : es
        ? "Continuar animación"
        : "Resume animation";
  const back = es ? "Paso anterior" : "Previous step";
  const next = es ? "Paso siguiente" : "Next step";

  return (
    <div className="demo-controls">
      <div className="demo-caption" aria-live={playing ? "off" : "polite"} aria-atomic="true">
        <span className="sr-only">
          {es ? "Paso" : "Step"} {step + 1}.{" "}
        </span>
        {captions.map((caption, i) => (
          <span key={i} className={i === step ? "" : "invisible"} aria-hidden={i !== step}>
            {caption}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <span className="text-xs text-foreground-muted">{label}</span>
        <div
          role="group"
          aria-label={es ? "Controles del ejemplo" : "Example controls"}
          className="ml-auto flex items-center gap-1"
        >
          <span className="mr-2 text-xs tabular-nums text-foreground-dim">
            {es ? "Paso" : "Step"} {step + 1} / {captions.length}
          </span>
          <button
            type="button"
            disabled={step === 0}
            onClick={() => seek(step - 1)}
            aria-label={back}
            title={back}
            className="demo-icon-button"
          >
            <ChevronLeft aria-hidden className="size-5" />
          </button>
          {!reduced && (
            <button
              type="button"
              onClick={toggle}
              aria-label={action}
              title={action}
              className="demo-icon-button demo-play"
            >
              <PlayIcon aria-hidden className="size-4" />
            </button>
          )}
          <button
            type="button"
            disabled={finished}
            onClick={() => seek(step + 1)}
            aria-label={next}
            title={next}
            className="demo-icon-button"
          >
            <ChevronRight aria-hidden className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
