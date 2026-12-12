import { getData, type Lang } from "../cvData";
import { normalize, searchFacts } from "./facts";
import { CASE_IDS, cases, type CaseId } from "./cases";
import { JD_PREFIX, validateMatchReport } from "./match";
import type { PageTarget } from "./targets";

type Answer = { text: string; targets: PageTarget[]; topic?: CaseId };

// No model involved. Only show literal excerpts, or a named editorial example.
export function localAnswer(question: string, lang: Lang): Answer {
  const es = lang === "es";
  const q = normalize(question).replace(/^[¿¡]/, "");
  const data = getData(lang);
  if (question.startsWith(JD_PREFIX)) {
    const text = normalize(question.slice(JD_PREFIX.length));
    const technologies = [
      ...new Set([
        ...Object.values(data.skills).flat(),
        ...data.experience.flatMap((e) => e.stack),
        ...data.projects.flatMap((p) => p.stack),
      ]),
    ];
    const found = technologies.filter((name) => {
      const term = normalize(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(?:^|[^a-z0-9])${term}(?:$|[^a-z0-9])`).test(text);
    });
    const targets = found.flatMap((name) => searchFacts(name, 1, lang).map((r) => r.page));
    return {
      text:
        (es
          ? "El análisis con IA no está disponible. Solo comparé nombres de tecnologías. "
          : "AI analysis is unavailable. I only compared technology names. ") +
        (found.length
          ? (es ? "Coincidencias en el CV" : "Also listed on the CV") + " · " + found.join(", ") + "."
          : es
            ? "No encontré coincidencias exactas."
            : "No exact matches found."),
      targets: [...new Set(targets)].slice(0, 3),
    };
  }
  const catalog = cases(lang);
  const topic = CASE_IDS.find((id) => normalize(catalog[id].title) === q);
  if (topic) return { topic, text: catalog[topic].answer, targets: [catalog[topic].source] };
  if (/^(hola|hi|hello|gracias|thanks)\b[! .]*$/.test(q))
    return {
      text: es
        ? "Puedo buscar en el CV de Benjamín. Prueba con un proyecto, una tecnología o una publicación."
        : "I can search Benjamín’s CV. Try a project, technology or paper.",
      targets: [],
    };
  if (/^(donde trabaja|cargo actual|current roles?|where does .*work)|trabaja (ahora|actualmente)/.test(q)) {
    return {
      text: data.experience
        .flatMap((e) =>
          e.roles.filter((r) => r.current).map((r) => `${r.company} · ${r.title} (${r.period})`),
        )
        .join("\n"),
      targets: ["experience-itau", "experience-doctor911"],
    };
  }
  if (/^(contacto?|correo|email|linkedin)\b|como (contactar|escribir)/.test(q))
    return { text: data.profile.email, targets: ["contact"] };
  const followUp = CASE_IDS.find((id) => normalize(catalog[id].question) === q);
  const queries = {
    agents: es ? "contexto entorno" : "context environment",
    retrieval: "recall",
    evaluation: es ? "datos personales crisis" : "personal crisis",
    transfer: "2612.15723",
  };
  const results = searchFacts(followUp ? queries[followUp] : question, 3, lang);
  if (!results.length)
    return {
      text: es
        ? "No encontré esa información en el CV. Puedes probar con otro término o escribirle a Benjamín."
        : "I couldn’t find that in the CV. Try another term or contact Benjamín.",
      targets: ["contact"],
    };
  const top = results[0];
  const matches = results.filter((r) => r.score >= top.score * 0.85 && r.page !== top.page);
  const selected = [top, ...matches.slice(0, 1)];
  return {
    text: (es ? "Fragmentos del CV" : "CV excerpts") + "\n" + selected.map((r) => "• " + r.fact).join("\n"),
    targets: selected.map((r) => r.page),
  };
}

// The sample is explicitly labeled. Select its excerpts from the same index as live matches.
export function sampleReport(lang: Lang) {
  const es = lang === "es";
  const mcp = searchFacts(es ? "MCP herramientas A2A gateways" : "MCP tools A2A gateways", 6, lang).find(
    (r) => r.page === "experience-itau" && /MCP/.test(r.fact),
  );
  const evals = searchFacts("recall", 6, lang).find(
    (r) => r.page === "experience-doctor911" && r.fact.includes("recall@k"),
  );
  if (!mcp || !evals || searchFacts("Kubernetes CKA", 1, lang).length) return null;
  const citations = new Map([mcp, evals].map(({ id, fact, page }) => [id, { fact, page }]));
  return validateMatchReport(
    {
      role: "AI Engineer",
      summary: es
        ? "Hay evidencia de integración y evaluación. La certificación CKA queda por confirmar."
        : "Integration and evaluation are documented. CKA certification still needs verification.",
      rows: [
        {
          requirement: es ? "Integración con MCP" : "MCP integration",
          verdict: "met",
          evidenceId: mcp.id,
          evidence: es
            ? "En Itaú conecta agentes con herramientas internas."
            : "At Itaú he connects agents to internal tools.",
        },
        {
          requirement: es ? "Evaluación de RAG" : "RAG evaluation",
          verdict: "met",
          evidenceId: evals.id,
          evidence: es
            ? "En Doctor911 medía recuperación, fidelidad y tiempo de ejecución."
            : "At Doctor911 he measured retrieval, faithfulness and runtime.",
        },
        {
          requirement: "Kubernetes · CKA",
          verdict: "missing",
          evidenceId: null,
          evidence: es ? "La certificación no figura en el CV." : "The CV does not list this certification.",
        },
      ],
    },
    citations,
  );
}
