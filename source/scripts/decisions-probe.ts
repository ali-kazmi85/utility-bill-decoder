/**
 * Experiment (M9): could the OpenAI Decisions API check a first read cheaply? For each golden
 * bill (clean and degraded), every known Level 1 value is stated three ways: correct, with one
 * digit changed, and with two digits swapped. Each set goes in its own request. We measure how
 * often correct values pass and planted errors are caught at several probability thresholds.
 *
 *   npm run decisions-probe
 *   npm run decisions-probe -- --bills KESC_0008 --conditions clean --detail original
 *
 * Results: evals/results/<time>_decisions-probe.json. Not part of the pipeline (lib/decide.ts).
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { buildStatements, checkStatements, DECIDE_MODEL, type ErrorKind } from "../lib/decide";
import type { Golden } from "../lib/eval";
import { DEGRADE, degradeImage, prepareImage } from "../lib/image";
import { loadPrompt } from "../lib/prompts";

const APP_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(APP_ROOT, "..");
if (existsSync(path.join(APP_ROOT, ".env"))) process.loadEnvFile(path.join(APP_ROOT, ".env"));
const GOLDEN_DIRS = [path.join(APP_ROOT, "evals/golden"), path.join(REPO_ROOT, "context/research/golden")];

const { values: args } = parseArgs({
  options: {
    bills: { type: "string" },
    conditions: { type: "string", default: "clean,mild,harsh" },
    detail: { type: "string", default: "high" },
    label: { type: "string" },
  },
});

type Kind = "true" | ErrorKind;
const KINDS: Kind[] = ["true", "digit", "swap"];
const THRESHOLDS = [0.5, 0.7, 0.8, 0.9, 0.95];
const PRICE_INPUT = 0.1 / 1e6;
const PRICE_CACHED = 0.01 / 1e6;

interface Row { bill: string; condition: string; kind: Kind; field: string; value: number | string; p: number | null }

async function main() {
  const wanted = args.bills?.split(",").map((s) => s.trim());
  const goldens = GOLDEN_DIRS.filter(existsSync)
    .flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Golden))
    .filter((g) => !wanted || wanted.includes(g.bill_id));
  const conditions = args.conditions!.split(",");
  const prompt = loadPrompt("decide", APP_ROOT);
  console.log(`${goldens.length} bills × ${conditions.join("/")} × ${KINDS.join("/")}; ${DECIDE_MODEL}, detail ${args.detail}, prompt decide v${prompt.version}\n`);

  const rows: Row[] = [];
  let input = 0, cached = 0, calls = 0;
  const ms: number[] = [];
  const jobs = goldens.flatMap((g) => conditions.map((c) => ({ g, c })));
  let next = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (next < jobs.length) {
      const { g, c } = jobs[next++];
      let image: Buffer = readFileSync(path.join(REPO_ROOT, g.image));
      if (c !== "clean") image = await degradeImage(image, c as keyof typeof DEGRADE);
      const { dataUrl } = await prepareImage(image);
      await Promise.all(KINDS.map(async (kind) => {
        const statements = buildStatements(g.level1, kind === "true" ? undefined : kind);
        const r = await checkStatements(dataUrl, statements, { detail: args.detail as "high" | "original", root: APP_ROOT });
        calls++; ms.push(r.ms);
        input += r.usage?.input_tokens ?? 0; cached += r.usage?.cached_tokens ?? 0;
        statements.forEach((s, i) => rows.push({ bill: g.bill_id, condition: c, kind, field: s.field, value: s.value, p: r.probabilities[i] }));
      }));
      console.log(`  ${g.bill_id.padEnd(30)} ${c}`);
    }
  }));

  const summary: Record<string, unknown> = {};
  console.log("\nCorrect values passed (p ≥ t) / planted errors caught (p < t); refusals count as caught/failed:");
  console.log(`  ${"condition".padEnd(9)} ${"kind".padEnd(6)} ${"n".padStart(4)} ${"mean p".padStart(7)}  ${THRESHOLDS.map((t) => `t=${t}`.padStart(7)).join(" ")}`);
  for (const c of conditions) {
    for (const kind of KINDS) {
      const ps = rows.filter((r) => r.condition === c && r.kind === kind).map((r) => r.p ?? 0);
      const rate = (t: number) => (kind === "true" ? ps.filter((p) => p >= t) : ps.filter((p) => p < t)).length / ps.length;
      const mean = ps.reduce((a, b) => a + b, 0) / ps.length;
      summary[`${c}/${kind}`] = { n: ps.length, mean, rates: Object.fromEntries(THRESHOLDS.map((t) => [t, rate(t)])) };
      console.log(`  ${c.padEnd(9)} ${kind.padEnd(6)} ${String(ps.length).padStart(4)} ${mean.toFixed(3).padStart(7)}  ${THRESHOLDS.map((t) => `${(rate(t) * 100).toFixed(0)}%`.padStart(7)).join(" ")}`);
    }
    // Gate view: a bill skips the second read only if every correct statement passes.
    const bills = [...new Set(rows.filter((r) => r.condition === c).map((r) => r.bill))];
    const gate = THRESHOLDS.map((t) => bills.filter((b) => rows.filter((r) => r.bill === b && r.condition === c && r.kind === "true").every((r) => (r.p ?? 0) >= t)).length);
    summary[`${c}/gate`] = Object.fromEntries(THRESHOLDS.map((t, i) => [t, gate[i] / bills.length]));
    console.log(`  ${c.padEnd(9)} ${"gate".padEnd(6)} ${String(bills.length).padStart(4)} ${"".padStart(7)}  ${gate.map((g) => `${g}/${bills.length}`.padStart(7)).join(" ")}   (bills where every correct value passes)`);
  }
  const cost = (input - cached) * PRICE_INPUT + cached * PRICE_CACHED;
  ms.sort((a, b) => a - b);
  console.log(`\n${calls} calls, ${input.toLocaleString()} input tokens (${cached.toLocaleString()} cached), $${cost.toFixed(4)}; latency median ${ms[ms.length >> 1]} ms, max ${ms.at(-1)} ms`);

  // The worst misses: correct values with low p, planted errors with high p.
  const worst = (kind: "true" | "planted") => rows
    .filter((r) => (kind === "true" ? r.kind === "true" : r.kind !== "true"))
    .sort((a, b) => (kind === "true" ? (a.p ?? 0) - (b.p ?? 0) : (b.p ?? 0) - (a.p ?? 0)))
    .slice(0, 8)
    .map((r) => `${r.bill} ${r.condition} ${r.kind} ${r.field}=${r.value}: p=${r.p?.toFixed(3) ?? "refusal"}`);
  console.log("\nLowest p on correct values:\n  " + worst("true").join("\n  "));
  console.log("Highest p on planted errors:\n  " + worst("planted").join("\n  "));

  const dir = path.join(APP_ROOT, "evals/results");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-")}_decisions-probe_${args.detail}${args.label ? `_${args.label}` : ""}.json`);
  writeFileSync(file, JSON.stringify({ model: DECIDE_MODEL, detail: args.detail, prompt: { decide: prompt.version }, calls, input, cached, cost, latencyMs: ms, summary, rows }, null, 1));
  console.log(`\nSaved ${path.relative(APP_ROOT, file)}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
