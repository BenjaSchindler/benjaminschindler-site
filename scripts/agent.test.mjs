// In-process tests. All model traffic is intercepted, even when a developer has a key set.
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";

const jiti = createJiti(import.meta.url, { alias: { "@": fileURLToPath(new URL("../", import.meta.url)) } });
const { POST } = await jiti.import("../app/api/agent/route.ts");
const { cases, CASE_IDS } = await jiti.import("../lib/agent/cases.ts");
const { searchFacts } = await jiti.import("../lib/agent/facts.ts");
const { localAnswer } = await jiti.import("../lib/agent/local.ts");
const { JD_PREFIX, validateMatchReport, samplePosting } = await jiti.import("../lib/agent/match.ts");
const { sanitizeMessages } = await jiti.import("../lib/agent/guards.ts");
const user = (content) => ({ role: "user", content });
const realFetch = globalThis.fetch;
const original = process.env.OPENAI_API_KEY;
let requests, script;
beforeEach(() => {
  process.env.OPENAI_API_KEY = "test-only";
  requests = [];
  script = [];
  globalThis.fetch = async (_url, init) => {
    const req = JSON.parse(init.body);
    requests.push(req);
    const next = script.shift();
    if (!next) throw new Error("No model response scripted");
    const item = next(req);
    const events = [
      typeof item === "string"
        ? { type: "response.output_text.delta", delta: item }
        : { type: "response.output_item.added", item },
      {
        type: "response.completed",
        response: {
          output: typeof item === "string" ? [] : [item],
          usage: { input_tokens: 12, output_tokens: 8 },
        },
      },
    ];
    return new Response(events.map((event) => "data: " + JSON.stringify(event) + "\n\n").join(""), {
      headers: { "Content-Type": "text/event-stream" },
    });
  };
});
afterEach(() => {
  globalThis.fetch = realFetch;
  if (original === undefined) delete process.env.OPENAI_API_KEY;
  else process.env.OPENAI_API_KEY = original;
});

function post(data) {
  return POST(new Request("http://localhost/api/agent", { method: "POST", body: JSON.stringify(data) }));
}
async function ask(question, options = {}) {
  const res = await post({ messages: [user(question)], ...options });
  assert.equal(res.status, 200);
  const frames = (await res.text())
    .trim()
    .split("\n\n")
    .map((x) => JSON.parse(x.slice(6)));
  assert.equal(frames.at(-1).type, "done");
  return frames;
}
const call = (name, args) => () => ({
  type: "function_call",
  name,
  call_id: "c" + requests.length,
  arguments: JSON.stringify(args),
});
const report = (id) => ({
  role: "AI Engineer",
  summary: "MCP",
  rows: [{ requirement: "MCP", verdict: "met", evidence: "Itaú uses MCP", evidenceId: id }],
});

test("all illustrated cases work without a provider and cite visible sources", async () => {
  for (const lang of ["es", "en"])
    for (const topic of CASE_IDS) {
      const data = cases(lang)[topic];
      const frames = await ask(data.title, { lang, topic, view: "concise" });
      assert.equal(frames[0].mode, "library");
      assert.deepEqual(frames.find((f) => f.type === "sources").targets, [data.source]);
      assert.equal(frames.find((f) => f.action === "case").topic, topic);
    }
  assert.equal(requests.length, 0);
});

test("a real search result is required for a positive verdict, with a bounded retry", async () => {
  script = [
    call("search_cv", { query: "Itaú MCP A2A" }),
    call("report_match", report("invented")),
    (req) => {
      const search = req.input.find((i) => i.type === "function_call_output");
      const id = JSON.parse(search.output).results[0].id;
      return call("report_match", report(id))();
    },
  ];
  const frames = await ask(JD_PREFIX + "\nAI Engineer, MCP. Please email me.");
  assert.equal(requests.length, 3);
  assert.deepEqual(
    requests[0].tools.map((t) => t.name),
    ["search_cv", "report_match"],
  );
  assert.equal(requests[0].store, false);
  const reports = frames.filter((f) => f.report);
  assert.equal(reports.length, 1);
  const citation = reports[0].report.rows[0].citation;
  assert.equal(citation.page, "experience-itau");
  assert.match(citation.fact, /MCP/);
  assert.ok(!frames.some((f) => f.draft));
});

test("unsupported and duplicate report rows are rejected", () => {
  assert.equal(validateMatchReport(report("bad"), new Map()), null);
  const duplicate = report("id");
  duplicate.rows.push(duplicate.rows[0]);
  assert.equal(validateMatchReport(duplicate, new Map([["id", { page: "skills", fact: "MCP" }]])), null);
  const row = { ...report(null).rows[0], verdict: "missing", evidence: "Not listed" };
  assert.equal(validateMatchReport({ ...report(null), rows: [row] }, new Map()).fit, "weak");
});

test("a follow-up after a job posting gets normal tools and real retrieved excerpts", async () => {
  script = [call("search_cv", { query: "Itaú A2A" }), () => "At Itaú he uses A2A."];
  const frames = await ask("", {
    messages: [
      user(JD_PREFIX + "\nAI engineer"),
      { role: "assistant", content: "Match report" },
      user("What is he doing at Itaú?"),
    ],
  });
  assert.ok(requests[0].tools.some((t) => t.name === "draft_email"));
  assert.ok(!requests[0].tools.some((t) => t.name === "report_match"));
  const sources = frames.find((f) => f.type === "sources");
  assert.ok(sources.targets.includes("experience-itau"));
  assert.match(sources.evidence[0].fact, /A2A/);
});

test("provider failure falls back to CV search without claiming a match or drafting email", async () => {
  const frames = await ask(JD_PREFIX + "\nPython, Kubernetes. Contact us by email.");
  assert.equal(frames.filter((f) => f.type === "mode").at(-1).mode, "search");
  assert.match(frames.find((f) => f.type === "delta").text, /Python/);
  assert.ok(!frames.some((f) => f.type === "ui"));
});

test("bilingual retrieval separates the preprint and thesis and handles unsupported skills", () => {
  assert.equal(searchFacts("2612.15723", 1)[0].page, "transfer-paper");
  assert.equal(searchFacts("resultados tesis magíster", 1, "es")[0].page, "thesis");
  assert.equal(searchFacts("Kubernetes CKA", 1).length, 0);
  assert.match(localAnswer("¿Dónde trabaja?", "es").text, /Itaú.*\nDoctor911/);
  assert.match(localAnswer(cases("es").retrieval.question, "es").text, /recall@k/);
});

test("reject malformed or oversized request bodies, preserve the last character of a full posting", async () => {
  for (const body of [
    null,
    { messages: [{ role: "system", content: "Bad role" }] },
    { messages: [user("x"), user("y")] },
  ])
    assert.equal((await post(body)).status, 400);
  assert.equal((await post({ messages: [user("漢".repeat(35000))] })).status, 413);
  const content = JD_PREFIX + "\n" + "a".repeat(15999) + "!";
  assert.equal(sanitizeMessages([user(content)])[0].content, content);
  assert.equal(requests.length, 0);
});

test("the worked example cites two indexed facts, shows one gap and never contacts a model", async () => {
  for (const lang of ["es", "en"]) {
    const frames = await ask(JD_PREFIX + "\n" + samplePosting(lang), { lang });
    assert.equal(frames[0].mode, "library");
    const { rows } = frames.find((f) => f.report).report;
    assert.match(rows[0].citation.fact, /MCP/);
    assert.match(rows[1].citation.fact, /recall@k/);
    assert.equal(rows[2].verdict, "missing");
    assert.equal(rows[2].citation, undefined);
  }
  assert.equal(requests.length, 0);
});
