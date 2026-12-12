import { normalize, searchFacts, PROJECT_TARGET } from "./facts";
import { CASE_IDS } from "./cases";
import type OpenAI from "openai";
import { getData } from "../cvData";
import { COMPANY_TARGET, PAGE_TARGETS, type PageTarget } from "./targets";

// Read-only tools over the structured CV data, plus UI tools that act on the
// visitor's page. For a corpus this small, typed lookups and a keyword index
// beat embedding retrieval: every answer traces to a specific call and a
// specific place on the page, with no infrastructure to keep alive.

const en = getData("en");
const currentRoles = en.experience.flatMap((exp) => exp.roles.filter((role) => role.current));

export { SECTION_IDS, PAGE_TARGETS, targetForView } from "./targets";

// ── Tool schemas ─────────────────────────────────────────────────────────────
// strict:false — the lookup tools take optional enum filters, which strict
// mode would force into required+nullable for no practical gain here.

export const CV_TOOLS: OpenAI.Responses.FunctionTool[] = [
  {
    type: "function",
    name: "search_cv",
    description:
      "Keyword search over every fact in Benjamin's CV (roles, systems, projects, thesis, education, skills). Returns up to 6 facts, each with its source and page location; an empty list means the CV does not mention it. Best first call for specific questions such as 'has he used X?' or 'any experience with Y?'. Query in English keywords.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "English keywords, e.g. 'fastapi production' or 'kubernetes certification'.",
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_profile",
    description:
      "Profile: current role, bio, location and timezone, availability, spoken languages, contact links, and CV PDFs.",
    strict: false,
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "get_experience",
    description:
      "Full work history for overview questions: impact, per-role bullets, stack, and systems (OneClinik and the web agent at Doctor911).",
    strict: false,
    parameters: {
      type: "object",
      properties: {
        company: {
          type: "string",
          enum: en.experience.map((e) => e.company),
          description: "Restrict to one company. Omit for all companies.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_projects",
    description: "Client projects (MiAutoCheck, EPE) with description, highlights, and stack.",
    strict: false,
    parameters: {
      type: "object",
      properties: {
        name: {
          type: "string",
          enum: ["MiAutoCheck", "EPE"],
          description: "Restrict to one project. Omit for both.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_publications",
    description:
      "Research publications, newest first. Use transfer for the latest preprint (Teach One Model), filtering for the thesis follow-up, or omit paper for both.",
    strict: false,
    parameters: {
      type: "object",
      properties: { paper: { type: "string", enum: ["transfer", "filtering"] } },
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_thesis",
    description:
      "MSc thesis results and the later arXiv paper (venue, links). The paper extends the evaluation: never mix its figures with the thesis figures.",
    strict: false,
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "get_practice",
    description:
      "How he works, with evidence from real projects: agent workflows with business rules, prompt A/B experiments, permission-aware retrieval, LLM-as-judge evaluations.",
    strict: false,
    parameters: {
      type: "object",
      properties: {
        area: {
          type: "string",
          enum: ["harness", "prompts", "retrieval", "evals"],
          description: "Restrict to one practice area. Omit for all four.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_education_and_skills",
    description: "Degrees, the skills matrix, and spoken languages.",
    strict: false,
    parameters: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    type: "function",
    name: "explain_case",
    description:
      "Show an interactive explanation on explicit request for a diagram or walkthrough of a specific decision. agents = A2A vs MCP at Itaú, retrieval = access controls at Doctor911, evaluation = comparing prompts at EPE, transfer = Teach One Model. Ends the turn.",
    strict: true,
    parameters: {
      type: "object",
      properties: { topic: { type: "string", enum: [...CASE_IDS] } },
      required: ["topic"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "show_section",
    description:
      "Scroll the visitor's page to a section or to one specific item on it: a company card (experience-*), a Doctor911 live demo tab (doctor911-*), a project card (project-*), or a paper (transfer-paper, thesis-paper). Use when the visitor asks to see something, and for tours.",
    strict: false,
    parameters: {
      type: "object",
      properties: {
        section: { type: "string", enum: [...PAGE_TARGETS], description: "Where to scroll." },
        note: {
          type: "string",
          description:
            "Tours only: 6-12 words, the section name then one concrete fact. Streamed to the visitor as your words.",
        },
      },
      required: ["section"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "draft_email",
    description:
      "Show the visitor a ready-to-send email to Benjamin (they open it in their own mail app). Use when they want to contact, hire, interview, or meet him. Ends your turn.",
    strict: false,
    parameters: {
      type: "object",
      properties: {
        subject: { type: "string", description: "At most 8 words." },
        body: {
          type: "string",
          description:
            "From the visitor to Benjamin, in the visitor's language, at most 90 words. Use what they told you (role, company, topic); put unknowns in [brackets], e.g. [Your name].",
        },
      },
      required: ["subject", "body"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "report_match",
    description:
      "Render a requirement-by-requirement match table for a job description. Call exactly once per job description, after fetching evidence for each row. Ends your turn.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        role: { type: "string", description: "The role title, e.g. 'Senior AI Engineer'." },
        summary: {
          type: "string",
          description: "One sentence, at most 20 words: the main strength and the main gap.",
        },
        rows: {
          type: "array",
          description: "One row per key requirement, at most 6 rows.",
          items: {
            type: "object",
            properties: {
              requirement: { type: "string", description: "The requirement, condensed to a few words." },
              verdict: {
                type: "string",
                enum: ["met", "partial", "missing"],
                description:
                  "met = direct evidence in the CV data; partial = adjacent experience; missing = nothing relevant.",
              },
              evidenceId: {
                type: ["string", "null"],
                description:
                  "Copy the exact id of the best supporting search_cv fact from this turn. Use null for missing.",
              },
              evidence: {
                type: "string",
                description:
                  "At most 14 words: where the evidence lives and what it is. For missing: 'not in the CV data'.",
              },
            },
            required: ["requirement", "verdict", "evidence", "evidenceId"],
            additionalProperties: false,
          },
        },
      },
      required: ["role", "summary", "rows"],
      additionalProperties: false,
    },
  },
];

// ── Execution ────────────────────────────────────────────────────────────────

type ToolInput = Record<string, unknown>;
/** output feeds the model; sources are the page locations it drew on (shown as chips); summary goes to the trace. */
export type ToolRun = {
  output: string;
  sources: PageTarget[];
  summary: string;
  facts?: ReturnType<typeof searchFacts>;
};

const run = (data: unknown, sources: PageTarget[], summary: string): ToolRun => ({
  output: JSON.stringify(data),
  sources,
  summary,
});

export function runCvTool(name: string, input: ToolInput): ToolRun {
  switch (name) {
    case "search_cv": {
      const query = typeof input.query === "string" ? input.query.slice(0, 200) : "";
      const ranked = searchFacts(query, 6);
      const results = ranked.map(({ id, fact, source, page }) => ({ id, fact, source, page }));
      if (results.length === 0) {
        return run(
          { results: [], note: "Nothing in the CV matches. Say plainly that it is not in his CV." },
          [],
          "no match",
        );
      }
      // Chips point at where the strongest evidence lives, not every loose hit.
      const strong = ranked.filter((r) => r.score >= ranked[0].score * 0.6).slice(0, 3);
      return {
        ...run({ results }, [...new Set(strong.map((r) => r.page))], `${results.length} facts`),
        facts: ranked,
      };
    }
    case "get_profile": {
      const p = en.profile;
      return run(
        {
          name: p.name,
          current_roles: currentRoles.map(({ title, company, period }) => ({ title, company, period })),
          title: p.title,
          subtitle: p.subtitle,
          bio: p.bio,
          location: p.location,
          timezone: "America/Santiago",
          availability: "Open to opportunities",
          spoken_languages: en.languages,
          email: p.email,
          linkedin: p.linkedin,
          github: p.github,
          resume_pdf: { en: "/cv.pdf", es: "/cv-es.pdf" },
        },
        [...currentRoles.map((role) => COMPANY_TARGET[role.company]), "contact"],
        "profile · contact · availability",
      );
    }
    case "get_experience": {
      const company = typeof input.company === "string" ? input.company : null;
      const list = en.experience
        .filter((e) => !company || normalize(e.company) === normalize(company))
        .map((e) => ({
          company: e.company,
          period: e.period,
          impact: e.impact,
          summary: e.summary,
          stack: e.stack,
          systems: e.systems,
          roles: e.roles.map((r) => ({
            title: r.title,
            period: r.period,
            current: !!r.current,
            bullets: r.bullets,
          })),
        }));
      if (!list.length) return run({ error: "unknown company" }, [], "unknown company");
      const sources = company
        ? [COMPANY_TARGET[list[0].company] ?? "experience"]
        : (["experience"] as PageTarget[]);
      return run(list, sources, `${list.length} ${list.length === 1 ? "company" : "companies"}`);
    }
    case "get_projects": {
      const projectName = typeof input.name === "string" ? input.name : null;
      const list = en.projects
        .filter((p) => !projectName || p.name === projectName)
        .map((p) => ({
          name: p.name,
          context: p.context,
          tagline: p.tagline,
          description: p.description,
          highlights: p.highlights,
          stack: p.stack,
        }));
      if (!list.length) return run({ error: "unknown project" }, [], "unknown project");
      const sources = projectName
        ? [PROJECT_TARGET[projectName] ?? "projects"]
        : (["projects"] as PageTarget[]);
      return run(list, sources, `${list.length} ${list.length === 1 ? "project" : "projects"}`);
    }
    case "get_publications": {
      if (input.paper === "transfer") return run(en.transferPaper, ["transfer-paper"], "Teach One Model");
      if (input.paper === "filtering") return run(en.thesis.paper, ["thesis-paper"], "Geometric Filtering");
      return run([en.transferPaper, en.thesis.paper], ["transfer-paper", "thesis-paper"], "2 papers");
    }
    case "get_thesis": {
      const t = en.thesis;
      return run(
        {
          title: t.title,
          subtitle: t.subtitle,
          advisor: t.advisor,
          institution: t.institution,
          defended: `${t.date} · Maximum Distinction`,
          abstract: t.abstract,
          stats: t.stats,
          results_delta_pp_macro_f1_vs_smote: t.results.map((r) => ({
            method: r.method,
            delta: r.delta,
            ours: r.isOurs,
          })),
          subsequent_paper: t.paper,
        },
        ["thesis"],
        "stats · 5 method deltas · paper",
      );
    }
    case "get_practice": {
      const area = typeof input.area === "string" ? input.area : null;
      const list = en.practice
        .filter((p) => !area || p.id === area)
        .map((p) => ({
          area: p.id,
          title: p.title,
          project: p.project,
          definition: p.definition,
          evidence: p.evidence,
        }));
      if (!list.length) return run({ error: "unknown practice area" }, [], "unknown area");
      return run(list, ["practice"], `${list.length} areas`);
    }
    case "get_education_and_skills": {
      return run(
        {
          education: en.education.map((e) => ({
            degree: e.degree,
            note: e.note,
          })),
          skills: en.skills,
          spoken_languages: en.languages,
        },
        ["education", "skills"],
        "degrees · skills · languages",
      );
    }
    default:
      return run({ error: `unknown tool: ${name}` }, [], "unknown tool");
  }
}
