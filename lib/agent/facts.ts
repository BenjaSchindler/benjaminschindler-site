import { getData, type Lang } from "../cvData";
import { COMPANY_TARGET, type PageTarget } from "./targets";
export const PROJECT_TARGET: Record<string, PageTarget> = {
  MiAutoCheck: "project-miautocheck",
  EPE: "project-epe",
};
const SYSTEM_TARGET: Record<string, PageTarget> = {
  oneclinik: "doctor911-oneclinik",
  web: "doctor911-web",
};

// ── search_cv index ──────────────────────────────────────────────────────────
// One fact per bullet/highlight/stat, each tagged with where it lives on the
// page. Index each language separately, including localized role names.

type Fact = { text: string; source: string; target: PageTarget };

function buildFacts(lang: Lang): Fact[] {
  const data = getData(lang);
  const es = lang === "es";
  const currentRoles = data.experience.flatMap((e) => e.roles.filter((r) => r.current));
  const facts: Fact[] = [];
  const add = (text: string, source: string, target: PageTarget) => facts.push({ text, source, target });
  const p = data.profile;
  for (const role of currentRoles) {
    add(
      es
        ? `Cargo actual: ${role.title} en ${role.company} (${role.period}).`
        : `Current role: ${role.title} at ${role.company} (${role.period}).`,
      "Profile",
      COMPANY_TARGET[role.company],
    );
  }
  add(
    es ? `Vive en ${p.location}. Abierto a oportunidades.` : `Based in ${p.location}. Open to opportunities.`,
    "Profile",
    "contact",
  );
  add(
    `${es ? "Idiomas" : "Spoken languages"}: ${data.languages.map((l) => `${l.name} (${l.level})`).join(", ")}.`,
    "Languages",
    "skills",
  );

  for (const exp of data.experience) {
    const target = COMPANY_TARGET[exp.company] ?? "experience";
    add(`${exp.company} (${exp.period}): ${exp.impact ?? exp.summary}`, exp.company, target);
    add(`${exp.company}: ${exp.stack.join(", ")}.`, exp.company, target);
    for (const role of exp.roles) {
      add(`${role.title} · ${exp.company} (${role.period})`, exp.company, target);
      for (const b of role.bullets) add(b, `${exp.company} · ${role.title} (${role.period})`, target);
    }
    for (const sys of exp.systems ?? []) {
      const sysTarget = SYSTEM_TARGET[sys.id] ?? target;
      const source = `${exp.company} · ${sys.name}`;
      add(
        `${sys.name}: ${sys.tagline}. ${sys.description} Stack: ${sys.stack.join(", ")}.`,
        source,
        sysTarget,
      );
      for (const h of sys.highlights) add(h, source, sysTarget);
    }
  }
  for (const proj of data.projects) {
    const target = PROJECT_TARGET[proj.name] ?? "projects";
    const source = `${proj.name} (${proj.context})`;
    add(
      `${proj.name}: ${proj.tagline}. ${proj.description} Stack: ${proj.stack.join(", ")}.`,
      source,
      target,
    );
    for (const h of proj.highlights) add(h, source, target);
  }
  for (const pr of data.practice) {
    add(`${pr.title}: ${pr.definition} ${pr.evidence.join(" ")}`, `${pr.project} · ${pr.title}`, "practice");
  }
  const t = data.thesis;
  add(
    es
      ? `Tesis de magíster · ${t.title}, ${t.institution}, ${t.date}. ${t.abstract}`
      : `MSc thesis "${t.title}: ${t.subtitle}", ${t.institution}, ${t.date}, advised by ${t.advisor}, Maximum Distinction. ${t.abstract}`,
    "MSc thesis",
    "thesis",
  );
  add(
    `${es ? "Estadísticas de la tesis" : "Thesis statistics"}: ${t.stats.configs} ${es ? "configuraciones" : "configurations"}, p ${t.stats.pValue}, Cohen's d ${t.stats.cohenD}, ${es ? "tasa de victoria" : "win rate"} vs SMOTE ${t.stats.winRate}. Δ macro-F1 vs SMOTE: ${t.results.map((r) => `${r.method} ${r.delta > 0 ? "+" : ""}${r.delta} pp`).join("; ")}.`,
    "MSc thesis",
    "thesis",
  );
  const paper = data.transferPaper;
  add(
    `arXiv "${paper.title}" (${paper.authors.join(", ")}, arXiv:2612.15723, ${paper.date}). LoRA. ${paper.summary} ${paper.details}`,
    "arXiv preprint",
    "transfer-paper",
  );
  add(
    `arXiv "${t.paper.title}" (${t.paper.authors.join(", ")}; arXiv:2608.13866, ${t.paper.date}; ${t.paper.venue}): ${t.paper.summary}`,
    "arXiv paper",
    "thesis-paper",
  );
  for (const ed of data.education) {
    add(`${ed.degree}, ${ed.institution}. ${ed.note ?? ""}`.trim(), ed.degree, "education");
  }
  for (const [category, items] of Object.entries(data.skills)) {
    add(`${category}: ${items.join(", ")}.`, "Skills", "skills");
  }
  return facts;
}

const STOPWORDS = new Set(
  "a an and or of in on at for with to by from the is was were be been does did do has have had he his him it its any some what which who how when where about than that this these those there their benjamin schindler experience work worked working use used using know knows de la el las los sobre desde que cual quien tiene con ha una unos del en como por para al donde trabaja trabajo sabe hay su sus hizo usó uso experiencia ejemplo tiene puedes ha me mi mas decir dar contar hacer entre se he has does built build building can tell give explain please un es esta describe show skills his tiene".split(
    " ",
  ),
);
const ALIASES: Record<string, string> = {
  k8s: "kubernetes",
  postgres: "postgresql",
  js: "javascript",
  ts: "typescript",
  genai: "llm",
  agentic: "agent",
  multiagente: "agente",
  multiagent: "agent",
  tesis: "thesis",
  paper: "arxiv",
  doctor: "doctor911",
  idiomas: "languages",
  idioma: "languages",
};

// Combining accents (U+0300–U+036F), stripped after NFD so "evaluación" matches "evaluacion".
const ACCENTS = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");
export const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(ACCENTS, "");
const tokenize = (s: string) =>
  normalize(s)
    .split(/[^a-z0-9+#.-]+/)
    .flatMap((w) => (w.includes("-") ? [w, ...w.split("-")] : [w]))
    .map((w) => w.replace(/^[.-]+|[.-]+$/g, ""))
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map((w) => (Object.prototype.hasOwnProperty.call(ALIASES, w) ? ALIASES[w] : w));

// Light stemming: "forecast" finds "forecasting", "agents" finds "agent" —
// but "product" must not find "production", so only inflection suffixes count.
const SUFFIXES = ["s", "es", "ed", "ing", "er", "ers", "ly"];
const sameStem = (a: string, b: string) => {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  return short.length >= 3 && long.startsWith(short) && SUFFIXES.includes(long.slice(short.length));
};
const termMatches = (q: string, tokens: string[]) => tokens.some((f) => f === q || sameStem(q, f));

function index(lang: Lang) {
  return buildFacts(lang).map((f, i) => ({ ...f, id: lang + i, tokens: tokenize(`${f.text} ${f.source}`) }));
}
const indexes = { en: index("en"), es: index("es") };

export function searchFacts(query: string, limit: number, lang: Lang = "en") {
  const facts = indexes[lang];
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];
  const idf = new Map(
    terms.map((q) => {
      const df = facts.filter((f) => termMatches(q, f.tokens)).length;
      return [q, Math.log(1 + facts.length / (1 + df))];
    }),
  );
  return facts
    .map((f) => {
      const hits = terms.filter((q) => termMatches(q, f.tokens));
      return { f, hits: hits.length, score: hits.reduce((s, q) => s + (idf.get(q) ?? 0), 0) };
    })
    .filter((r) => r.hits > 0)
    .sort((a, b) => b.score - a.score || b.hits - a.hits)
    .slice(0, limit)
    .map(({ f, score }) => ({ id: f.id, fact: f.text, source: f.source, page: f.target, score }));
}
