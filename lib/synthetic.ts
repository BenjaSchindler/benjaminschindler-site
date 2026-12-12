// Deterministic seeded data generators for visualizations.
// We use mulberry32 — a small, fast PRNG with good statistical properties
// for visualization purposes.

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return function () {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = t;
    r = Math.imul(r ^ (r >>> 15), r | 1);
    r ^= r + Math.imul(r ^ (r >>> 7), r | 61);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number): number {
  // Box-Muller transform — returns a sample from N(0,1).
  const u1 = Math.max(rand(), 1e-9);
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

// ── Forecasting (WiseConn) ────────────────────────────────────────────────────
//
// Soil moisture % over `days` days. Looks like real ag-tech sensor data:
// slow seasonal cycle + diurnal-ish wobble + irrigation events (sharp jumps)
// + measurement noise. Forecast diverges from ground truth as a function of
// model variance.

export type ForecastPoint = {
  day: number;
  actual: number | null;
  forecast: number | null;
  /** Confidence interval as [low, high] tuple — Recharts renders this as a band. */
  ciRange: [number, number] | null;
};

export type ModelKind = "transformer" | "lstm" | "cnn";

const MODEL_PROFILE: Record<ModelKind, { biasScale: number; bandWidth: number; smoothness: number }> = {
  transformer: { biasScale: 0.6, bandWidth: 4.0, smoothness: 0.85 },
  lstm: { biasScale: 1.0, bandWidth: 5.5, smoothness: 0.7 },
  cnn: { biasScale: 1.4, bandWidth: 7.5, smoothness: 0.55 },
};

export function buildForecastSeries(opts: {
  days?: number;
  forecastDays?: number;
  model?: ModelKind;
  seed?: number;
}): ForecastPoint[] {
  const days = opts.days ?? 60;
  const forecastDays = opts.forecastDays ?? 14;
  const model = opts.model ?? "transformer";
  const seed = opts.seed ?? 42;

  const rng = mulberry32(seed);
  const profile = MODEL_PROFILE[model];

  const series: ForecastPoint[] = [];

  // Ground truth: seasonal baseline + irrigation jumps
  const baseline = 38; // % moisture
  const seasonAmp = 6;
  const truth: number[] = [];
  for (let i = 0; i < days + forecastDays; i++) {
    const season = Math.sin((i / 18) * Math.PI * 2) * seasonAmp;
    const slow = Math.sin((i / 7) * Math.PI * 2) * 1.6;
    const noise = gaussian(rng) * 1.1;
    // Irrigation events: every ~10 days, +6 to +9 jump that decays
    const irrigationPhase = (i + seed) % 11;
    const irrigation = irrigationPhase < 3 ? (3 - irrigationPhase) * 2.4 : 0;
    truth.push(baseline + season + slow + noise + irrigation);
  }

  // Forecast: starts as a slightly drifted version of truth at day=days,
  // diverges over the forecast horizon according to model variance
  const forecastRng = mulberry32(seed + (model === "transformer" ? 7 : model === "lstm" ? 13 : 19));
  let forecastBias = gaussian(forecastRng) * profile.biasScale * 0.8;

  for (let i = 0; i < days + forecastDays; i++) {
    const isHistorical = i < days;
    const isForecast = i >= days - 1; // overlap one for line continuity
    let forecast: number | null = null;
    let ciLow: number | null = null;
    let ciHigh: number | null = null;

    if (isForecast) {
      const horizon = i - (days - 1); // 0..forecastDays
      // Drift: the further out, the more the forecast wanders
      forecastBias += gaussian(forecastRng) * profile.biasScale * 0.18;
      const drift = forecastBias * Math.min(horizon / 3, 1);
      forecast = horizon === 0 ? truth[i]
        : profile.smoothness * truth[i] + (1 - profile.smoothness) * (truth[i - 1] ?? truth[i]) + drift;

      const widthGrowth = 1 + horizon / Math.max(forecastDays - 1, 1);
      const w = profile.bandWidth * widthGrowth * 0.5;
      ciLow = forecast - w;
      ciHigh = forecast + w;
    }

    series.push({
      day: i,
      actual: isHistorical ? round1(truth[i]) : null,
      forecast: forecast == null ? null : round1(forecast),
      ciRange: ciLow == null || ciHigh == null ? null : [round1(ciLow), round1(ciHigh)],
    });
  }

  return series;
}

function round1(x: number) {
  return Math.round(x * 10) / 10;
}

// A small, fixed teaching example in SVG coordinates. Keep the same positions
// throughout so a reader can follow individual candidates across methods.
export function buildThesisScatter() {
  const anchors = [
    [103, 119], [144, 68], [185, 103], [221, 49], [266, 87],
    [145, 161], [194, 190], [228, 133], [292, 151], [251, 199],
  ];
  const pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [8, 9]];
  const smote = pairs.map(([a, b]) => {
    const [x1, y1] = anchors[a];
    const [x2, y2] = anchors[b];
    return { x1, y1, x2, y2, x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  });
  const generated = [
    [87, 113], [125, 81], [199, 113], [207, 34], [280, 69],
    [144, 136], [172, 198], [249, 122], [307, 158], [233, 181],
    [40, 61], [53, 152], [85, 188], [144, 26], [177, 143],
    [328, 98], [361, 53], [337, 196], [111, 219], [307, 31],
  ];
  const ranked = generated.map(([x, y]) => {
    const distances = anchors.map(([ax, ay]) => Math.hypot(ax - x, ay - y));
    const distance = Math.min(...distances);
    return { x, y, distance, nearest: anchors[distances.indexOf(distance)] };
  }).sort((a, b) => a.distance - b.distance);

  // Keep the closest half. Rescale their distances to weights from 1 to 0.25.
  const cutoff = ranked.length / 2;
  const min = ranked[0].distance;
  const range = ranked[cutoff - 1].distance - min;
  const candidates = ranked.map((p, i) => ({
    ...p, weight: i < cutoff ? 1 - 0.75 * (p.distance - min) / range : 0,
  }));
  return { anchors, smote, candidates, cutoff };
}
