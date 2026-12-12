"use client";

import { useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { buildForecastSeries } from "@/lib/synthetic";
import { palette } from "./primitives/colors";
import { useLanguage } from "@/lib/Language";
const HISTORY_DAYS = 60;
const FORECAST_DAYS = 14;

export function ForecastingChart() {
  const { lang } = useLanguage();
  const es = lang === "es";
  const [horizon, setHorizon] = useState(7);
  const data = useMemo(
    () => buildForecastSeries({ days: HISTORY_DAYS, forecastDays: FORECAST_DAYS, model: "cnn" }),
    [],
  );
  const accent = "var(--accent-warm)";
  const selected = data[HISTORY_DAYS - 1 + horizon];
  const number = new Intl.NumberFormat(es ? "es-CL" : "en-US", { maximumFractionDigits: 1 });

  return (
    <figure className="space-y-4">
      <figcaption>
        <p className="text-base font-medium">
          {es ? "Predicción de humedad del suelo" : "Soil moisture forecast"}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--foreground-dim)]">
          {es ? "60 días de historial · 14 días de predicción" : "60 days of history · 14-day forecast"}
        </p>
      </figcaption>
      <div className="aspect-[5/3] min-h-52 w-full bg-[var(--surface)] border border-[var(--border)] rounded p-1">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 300, height: 198 }}>
          <ComposedChart data={data} margin={{ top: 8, right: 18, bottom: 4, left: 0 }}>
            <CartesianGrid stroke={palette.border} strokeDasharray="2 4" />
            <XAxis
              dataKey="day"
              type="number"
              domain={[0, HISTORY_DAYS + FORECAST_DAYS - 1]}
              ticks={[0, 29, 59, 73]}
              tickFormatter={(value: number) =>
                value === 59 ? (es ? "Hoy" : "Today") : `${value > 59 ? "+" : ""}${value - 59}`
              }
              stroke={palette.textMuted}
              tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: palette.border }}
            />
            <YAxis
              stroke={palette.textMuted}
              tick={{ fontSize: 12, fontFamily: "var(--font-mono)" }}
              tickLine={false}
              axisLine={{ stroke: palette.border }}
              width={42}
              domain={[20, 60]}
              tickFormatter={(v: number) => `${Math.round(v)}%`}
            />
            <Tooltip
              contentStyle={{
                background: palette.surface,
                border: `1px solid ${palette.borderStrong}`,
                borderRadius: 4,
                fontFamily: "var(--font-mono)",
                fontSize: 11,
                color: palette.text,
              }}
              labelStyle={{ color: palette.textDim }}
              cursor={{ stroke: palette.borderStrong, strokeDasharray: "2 3" }}
              formatter={(value, name) => {
                const label = String(name ?? "");
                if (value == null) return ["–", label];
                if (Array.isArray(value)) {
                  const [lo, hi] = value as [number, number];
                  return [`${number.format(lo)}–${number.format(hi)}%`, label];
                }
                return [`${number.format(value as number)}%`, label];
              }}
              labelFormatter={(label) => `${es ? "Día" : "Day"} ${Number(label) - 59}`}
            />
            <ReferenceLine x={HISTORY_DAYS - 1} stroke={palette.textMuted} strokeDasharray="3 3" />
            <Area
              type="monotone"
              dataKey="ciRange"
              stroke="none"
              fill={accent}
              fillOpacity={0.22}
              isAnimationActive={false}
              connectNulls={false}
              name={es ? "Banda ilustrativa" : "Illustrative band"}
            />
            <Line
              type="monotone"
              dataKey="actual"
              stroke={palette.text}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
              connectNulls={false}
              name={es ? "Histórico" : "Historical"}
            />
            <Line
              type="monotone"
              dataKey="forecast"
              stroke={accent}
              strokeWidth={2}
              strokeDasharray="4 3"
              dot={false}
              isAnimationActive={false}
              connectNulls={false}
              name={es ? "Predicción" : "Forecast"}
            />
            {selected.forecast != null && (
              <ReferenceDot
                x={selected.day}
                y={selected.forecast}
                r={4}
                fill={accent}
                stroke={palette.bg}
                strokeWidth={1.5}
                ifOverflow="visible"
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--foreground-dim)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="block w-3 h-px bg-[var(--foreground)]" /> {es ? "Histórico" : "Historical"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="block w-3 h-px"
            style={{
              backgroundImage: `repeating-linear-gradient(90deg, ${accent} 0 4px, transparent 4px 8px)`,
              height: 2,
            }}
          />
          {es ? "Predicción" : "Forecast"}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="block w-3 h-2 rounded-sm"
            style={{ background: `color-mix(in srgb, ${accent} 30%, transparent)` }}
          />
          {es ? "Banda ilustrativa" : "Illustrative band"}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div role="group" aria-label={es ? "Día de predicción" : "Forecast day"} className="flex gap-1.5">
          {[1, 7, 14].map((day) => (
            <button
              type="button"
              key={day}
              className="demo-choice"
              aria-pressed={horizon === day}
              onClick={() => setHorizon(day)}
            >
              {es ? "Día" : "Day"} +{day}
            </button>
          ))}
        </div>
        {selected.forecast != null && selected.ciRange && (
          <output className="text-sm tabular-nums">
            <span className="sr-only">
              {es ? "Día" : "Day"} +{horizon}{" "}
            </span>
            <strong className="text-accent-warm">{number.format(selected.forecast)}%</strong>
            <span className="ml-2 text-foreground-dim">
              {es ? "Rango" : "Range"} {selected.ciRange.map((v) => number.format(v)).join("–")}%
            </span>
          </output>
        )}
      </div>
      <p className="text-xs leading-relaxed text-foreground-dim">
        {es
          ? "Cuanto más lejano es el día, mayor es la incertidumbre y más ancha la franja. Datos simulados."
          : "The band widens as forecasts become less certain further ahead. All data is simulated."}
      </p>
    </figure>
  );
}
