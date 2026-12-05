/**
 * Generate the scored CSVs from a folder of bills and the CSV templates (guide §8.2).
 *
 *   npm run generate                              # context/test/bills + context/test/csv → output/
 *   npm run generate -- --only KESC_0002,LESCO_0001
 *   npm run generate -- --fresh                   # ignore cached extractions
 *   npm run generate -- --bills <dir> --templates <dir> --out <dir>
 *   npm run generate -- --draft-only                # Level 2 without the phrasing model
 *
 * Every bill goes through the verified pipeline (record 004). Results are cached in
 * .cache/generate/<bill_id>.json, keyed by image hash, prompt versions and models, so
 * a re-run only reads bills that changed; Level 2 (M6) reuses the same cache.
 * A review of disputes, failing checks and flagged fields is printed and saved to
 * .cache/generate/review.json. If any bill fails, no CSV is written.
 *
 * Level 2 (record 009): each template question is mapped to its calculator, the facts
 * are phrased by the answer model and guarded, falling back to the draft answer.
 * Answers are cached in .cache/generate/answers/<bill_id>.json, keyed by facts,
 * prompt version and model; a summary goes to .cache/generate/level2-review.json.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { getModel } from "../lib/config";
import { parseCsv, validateLevel1Csv, validateLevel2Csv } from "../lib/csv";
import { providerFromFileName } from "../lib/extract";
import { buildLevel1Csv, buildLevel2Csv, cacheIsFresh, matchBillImages, questionIdFor, type CacheKey } from "../lib/generate";
import { makePhraser, phraseFacts, type Answer, type Phrase } from "../lib/level2/answer";
import { computeFacts } from "../lib/level2/calculators";
import { loadPrompt } from "../lib/prompts";
import type { Level1 } from "../lib/schema";
import { verifyBill, type VerifiedExtraction } from "../lib/verify";

const APP_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(APP_ROOT, "..");

const { values: args } = parseArgs({
  options: {
    bills: { type: "string", default: path.join(REPO_ROOT, "context/test/bills") },
    templates: { type: "string", default: path.join(REPO_ROOT, "context/test/csv") },
    out: { type: "string", default: path.join(REPO_ROOT, "output") },
    only: { type: "string" },
    fresh: { type: "boolean", default: false },
    concurrency: { type: "string", default: "3" },
    "draft-only": { type: "boolean", default: false },
  },
});

if (existsSync(path.join(APP_ROOT, ".env"))) process.loadEnvFile(path.join(APP_ROOT, ".env"));

const CACHE_DIR = path.join(APP_ROOT, ".cache/generate");

interface CacheEntry {
  key: CacheKey;
  result: VerifiedExtraction;
}

async function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Per-bill review: what verification disagreed on or couldn't confirm. Level 1 values only, no identifiers. */
function review(id: string, v: VerifiedExtraction) {
  const r = v.reconciliation;
  return {
    bill_id: id,
    verified: v.meta.verified,
    error: v.meta.error ?? null,
    disputes: r.fields
      .filter((f) => f.resolution !== "agreed")
      .map((f) => ({ field: f.field, first: f.first, second: f.second, reread: f.reread ?? null, final: f.final, resolution: f.resolution, confidence: f.confidence })),
    flagged: r.fields.filter((f) => f.resolution === "agreed" && f.confidence !== "high").map((f) => ({ field: f.field, confidence: f.confidence, note: f.note ?? null })),
    failingChecks: r.checks.final.filter((c) => c.status === "fail").map((c) => ({ id: c.id, detail: c.detail })),
    otherDisagreements: r.otherDisagreements,
    rereadCalls: v.rereads.length,
    nullFields: Object.entries(v.level1).filter(([, val]) => val === null).map(([k]) => k),
  };
}

async function main() {
  const template1Path = path.join(args.templates, "level1.csv");
  const template1 = readFileSync(template1Path, "utf8");
  const billIds = parseCsv(template1).rows.map((r) => r.bill_id);
  const wanted = args.only ? new Set(args.only.split(",").map((s) => s.trim())) : null;

  // Check the Level 2 template before spending any API calls.
  const template2Path = path.join(args.templates, "level2.csv");
  const template2 = readFileSync(template2Path, "utf8");
  const rows2 = parseCsv(template2).rows;
  for (const row of rows2) {
    questionIdFor(row);
    if (!billIds.includes(row.bill_id)) throw new Error(`level2.csv row for ${row.bill_id}/${row.question_id}: bill not in level1.csv`);
  }

  const match = matchBillImages(billIds, readdirSync(args.bills));
  if (match.missing.length || match.ambiguous.length) {
    throw new Error(
      [
        match.missing.length && `No image for: ${match.missing.join(", ")}`,
        ...match.ambiguous.map((a) => `Several images for ${a.bill_id}: ${a.files.join(", ")}`),
      ].filter(Boolean).join("\n"),
    );
  }

  const prompts = Object.fromEntries(["extract", "reread"].map((n) => [n, loadPrompt(n, APP_ROOT).version]));
  const models = { extract: getModel("extract"), verify: getModel("verify") };
  mkdirSync(CACHE_DIR, { recursive: true });

  console.log(`${billIds.length} bills in ${path.relative(REPO_ROOT, template1Path)}; models ${models.extract} + ${models.verify}; prompts extract v${prompts.extract}, reread v${prompts.reread}\n`);

  const results = await pool(billIds, Number(args.concurrency), async (id) => {
    const file = path.join(args.bills, match.found[id]);
    const image = readFileSync(file);
    const key: CacheKey = { imageSha256: createHash("sha256").update(image).digest("hex"), prompts, models };
    const cachePath = path.join(CACHE_DIR, `${id}.json`);
    const saved: CacheEntry | null = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : null;

    const skipRead = wanted && !wanted.has(id);
    if (saved && (skipRead || (!args.fresh && cacheIsFresh(saved.key, key)))) {
      console.log(`  ${id.padEnd(12)} cached${cacheIsFresh(saved.key, key) ? "" : " (STALE: --only skipped it)"}`);
      return { id, result: saved.result };
    }
    if (skipRead) return { id, error: "not in --only and no cached extraction" };

    try {
      const result = await verifyBill(image, { providerHint: providerFromFileName(match.found[id]) });
      writeFileSync(cachePath, JSON.stringify({ key, result } satisfies CacheEntry, null, 2));
      const disputes = result.reconciliation.fields.filter((f) => f.resolution !== "agreed").length;
      console.log(`  ${id.padEnd(12)} ${(result.meta.ms / 1000).toFixed(0)}s${result.meta.verified ? "" : " UNVERIFIED"}  disputes ${disputes}, re-reads ${result.rereads.length}`);
      return { id, result };
    } catch (err) {
      console.log(`  ${id.padEnd(12)} ERROR ${message(err)}`);
      return { id, error: message(err) };
    }
  });

  const failed = results.filter((r) => r.error);
  if (failed.length) {
    throw new Error(`${failed.length} bill(s) failed; no CSV written. Re-run to retry (finished bills are cached):\n  ${failed.map((f) => `${f.id}: ${f.error}`).join("\n  ")}`);
  }

  const done = results as { id: string; result: VerifiedExtraction }[];
  const reviews = done.map((r) => review(r.id, r.result));
  writeFileSync(path.join(CACHE_DIR, "review.json"), JSON.stringify({ date: new Date().toISOString(), prompts, models, bills: reviews }, null, 2) + "\n");

  console.log("\nReview (disputes, failing checks, flagged fields):");
  for (const r of reviews) {
    const lines = [
      !r.verified && `UNVERIFIED: ${r.error}`,
      ...r.disputes.map((d) => `${d.field}: ${JSON.stringify(d.first)} vs ${JSON.stringify(d.second)} → ${d.resolution} ${JSON.stringify(d.final)} (${d.confidence})`),
      ...r.failingChecks.map((c) => `check ${c.id} fails: ${c.detail}`),
      ...r.flagged.map((f) => `flagged ${f.field} (${f.confidence})${f.note ? `: ${f.note}` : ""}`),
      ...r.otherDisagreements.map((o) => `${o.field}: ${JSON.stringify(o.first)} vs ${JSON.stringify(o.second)} → ${o.resolution} ${JSON.stringify(o.final)}`),
    ].filter(Boolean);
    console.log(`  ${r.bill_id}:${lines.length ? "" : " clean"}${r.nullFields.length ? ` [null: ${r.nullFields.join(", ")}]` : ""}`);
    for (const l of lines) console.log(`      ${l}`);
  }

  const level1ByBill: Record<string, Level1> = Object.fromEntries(done.map((r) => [r.id, r.result.level1]));
  const csv = buildLevel1Csv(template1, level1ByBill);
  mkdirSync(args.out, { recursive: true });
  const outPath = path.join(args.out, "level1.csv");
  writeFileSync(outPath, csv, "utf8");

  // Read back what was written and validate it against the template once more.
  const problems = validateLevel1Csv(readFileSync(outPath, "utf8"), template1);
  if (problems.length) throw new Error(`Written level1.csv is not valid:\n  ${problems.join("\n  ")}`);
  console.log(`\nWrote ${path.relative(REPO_ROOT, outPath)}: ${done.length} rows, valid. Review saved to ${path.relative(REPO_ROOT, path.join(CACHE_DIR, "review.json"))}`);

  await level2(rows2, template2, Object.fromEntries(done.map((r) => [r.id, r.result])));
}

const ANSWER_DIR = path.join(CACHE_DIR, "answers");

interface AnswerCacheEntry {
  key: string;
  answer: Omit<Answer, "facts">;
}

async function level2(rows: ReturnType<typeof parseCsv>["rows"], template: string, results: Record<string, VerifiedExtraction>) {
  const draftOnly = args["draft-only"];
  const prompt = loadPrompt("answer", APP_ROOT).version;
  const model = draftOnly ? "draft-only" : getModel("answer");
  const phrase: Phrase | null = draftOnly ? null : makePhraser({ root: APP_ROOT });
  mkdirSync(ANSWER_DIR, { recursive: true });
  console.log(`\nLevel 2: ${rows.length} questions; ${draftOnly ? "draft answers only" : `phrasing with ${model}, prompt answer v${prompt}`}`);

  const caches: Record<string, Record<string, AnswerCacheEntry>> = {};
  for (const id of Object.keys(results)) {
    const p = path.join(ANSWER_DIR, `${id}.json`);
    caches[id] = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : {};
  }

  let cached = 0;
  const answers = await pool(rows, 6, async (row) => {
    const facts = computeFacts(results[row.bill_id].bill, questionIdFor(row));
    const key = createHash("sha256").update(JSON.stringify({ facts, prompt, model })).digest("hex");
    const hit = caches[row.bill_id][row.question_id];
    if (hit && hit.key === key && !args.fresh) {
      cached++;
      return { row, answer: { ...hit.answer, facts } as Answer };
    }
    const answer: Answer = phrase
      ? await phraseFacts(facts, phrase)
      : { question_id: facts.question_id, answer: facts.draft, source: "draft", problems: [], facts };
    const stored: Partial<Answer> = { ...answer };
    delete stored.facts;
    caches[row.bill_id][row.question_id] = { key, answer: stored as AnswerCacheEntry["answer"] };
    return { row, answer };
  });
  for (const [id, c] of Object.entries(caches)) writeFileSync(path.join(ANSWER_DIR, `${id}.json`), JSON.stringify(c, null, 2) + "\n");

  const byRow = new Map(answers.map((a) => [`${a.row.bill_id}/${a.row.question_id}`, a.answer]));
  const csv = buildLevel2Csv(template, (row) => byRow.get(`${row.bill_id}/${row.question_id}`)?.answer);
  const outPath = path.join(args.out, "level2.csv");
  writeFileSync(outPath, csv, "utf8");
  const problems = validateLevel2Csv(readFileSync(outPath, "utf8"), template);
  if (problems.length) throw new Error(`Written level2.csv is not valid:\n  ${problems.join("\n  ")}`);

  const sources = { model: 0, model_retry: 0, draft: 0 };
  for (const { answer } of answers) sources[answer.source]++;
  const unavailable = answers.filter((a) => !a.answer.facts.available).map((a) => `${a.row.bill_id}/${a.row.question_id}`);
  const flagged = answers.filter((a) => a.answer.problems.length).map((a) => ({ id: `${a.row.bill_id}/${a.row.question_id}`, source: a.answer.source, problems: a.answer.problems }));
  writeFileSync(path.join(CACHE_DIR, "level2-review.json"), JSON.stringify({ date: new Date().toISOString(), prompt, model, sources, unavailable, flagged }, null, 2) + "\n");

  console.log(`  answers: ${sources.model} model, ${sources.model_retry} after retry, ${sources.draft} draft fallback (${cached} cached)`);
  if (unavailable.length) console.log(`  bill lacks the data for: ${unavailable.join(", ")}`);
  for (const f of flagged) console.log(`  ${f.id} → ${f.source}: ${f.problems.join(" | ")}`);
  console.log(`Wrote ${path.relative(REPO_ROOT, outPath)}: ${rows.length} rows, valid.`);
}

main().catch((err) => {
  console.error(message(err));
  process.exit(1);
});
