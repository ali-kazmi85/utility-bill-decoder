/**
 * Extraction eval (record 006): run the first read on every golden bill and score it.
 *
 *   npm run eval                                   # all golden bills, default model
 *   npm run eval -- --bills KESC_0008,LESCO_0006   # a subset
 *   npm run eval -- --model gpt-6.2-astra --detail original --effort low
 *   npm run eval -- --rescore .cache/eval/<run>    # re-score saved extractions, no API calls
 *
 * Golden files: evals/golden/*.json (training bills) and, if present,
 * ../context/research/golden/*.json (research samples, kept out of git).
 * Summary saved to evals/results/<run>.json; raw extractions to .cache/eval/<run>/.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { getModel } from "../lib/config";
import { extractBill, providerFromFileName, type Extraction, type ExtractOptions, type ImageDetail } from "../lib/extract";
import { actualExtra, pct, scoreBill, summarise, type BillScore, type Golden } from "../lib/eval";

const APP_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(APP_ROOT, "..");
const GOLDEN_DIRS = [path.join(APP_ROOT, "evals/golden"), path.join(REPO_ROOT, "context/research/golden")];

const { values: args } = parseArgs({
  options: {
    bills: { type: "string" },
    model: { type: "string" },
    detail: { type: "string", default: "high" },
    effort: { type: "string" },
    concurrency: { type: "string", default: "4" },
    label: { type: "string" },
    rescore: { type: "string" },
  },
});

if (existsSync(path.join(APP_ROOT, ".env"))) process.loadEnvFile(path.join(APP_ROOT, ".env"));

function loadGoldens(): Golden[] {
  const wanted = args.bills?.split(",").map((s) => s.trim());
  const all = GOLDEN_DIRS.filter(existsSync).flatMap((dir) =>
    readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .map((f) => JSON.parse(readFileSync(path.join(dir, f), "utf8")) as Golden),
  );
  return wanted ? all.filter((g) => wanted.includes(g.bill_id)) : all;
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

async function main() {
  const goldens = loadGoldens();
  if (!goldens.length) throw new Error("No golden files found.");

  const model = args.model ?? getModel("extract");
  const detail = args.detail as ImageDetail;
  const effort = args.effort as ExtractOptions["reasoningEffort"];
  const run =
    args.rescore ? path.basename(args.rescore) :
    [new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"), model, detail, effort, args.label]
      .filter(Boolean)
      .join("_");
  const cacheDir = args.rescore ? path.resolve(args.rescore) : path.join(APP_ROOT, ".cache/eval", run);
  mkdirSync(cacheDir, { recursive: true });

  console.log(`Run ${run}: ${goldens.length} bills${args.rescore ? " (re-scoring saved extractions)" : ""}\n`);

  const results = await pool(goldens, Number(args.concurrency), async (g) => {
    const cached = path.join(cacheDir, `${g.bill_id}.json`);
    let ex: Extraction;
    if (args.rescore) {
      ex = JSON.parse(readFileSync(cached, "utf8"));
    } else {
      try {
        ex = await extractBill(readFileSync(path.join(REPO_ROOT, g.image)), {
          model,
          detail,
          reasoningEffort: effort,
          providerHint: providerFromFileName(g.image),
        });
      } catch (err) {
        console.log(`  ${g.bill_id}: ERROR ${err instanceof Error ? err.message : err}`);
        return null;
      }
      writeFileSync(cached, JSON.stringify(ex, null, 2));
    }
    const score = scoreBill(g, ex.level1, actualExtra(ex.bill));
    console.log(`  ${g.bill_id.padEnd(30)} ${score.correct}/${score.total}  ${(ex.meta.ms / 1000).toFixed(0)}s`);
    return { score, meta: ex.meta };
  });

  const ok = results.filter((r): r is { score: BillScore; meta: Extraction["meta"] } => r != null);
  const summary = summarise(ok.map((r) => r.score));

  console.log(`\nLevel 1 fields: ${summary.level1.correct}/${summary.level1.total} (${pct(summary.level1)})`);
  console.log(`All scored values (incl. history): ${summary.overall.correct}/${summary.overall.total} (${pct(summary.overall)})`);
  console.log(`Failed calls: ${results.length - ok.length}\n`);

  console.log("By field (below 100%):");
  for (const [field, t] of Object.entries(summary.byField).sort()) {
    if (t.correct < t.total) console.log(`  ${field.padEnd(28)} ${t.correct}/${t.total}`);
  }
  console.log("\nMismatches:");
  for (const { score } of ok) {
    for (const m of score.mismatches) {
      const detailText =
        m.missing || m.extra
          ? `missing ${JSON.stringify(m.missing)} extra ${JSON.stringify(m.extra)}`
          : `expected ${JSON.stringify(m.expected)} got ${JSON.stringify(m.actual)}`;
      console.log(`  ${score.bill_id} ${m.field}: ${detailText}`);
    }
  }

  const tokens = ok.reduce(
    (a, r) => ({ in: a.in + (r.meta.usage?.input_tokens ?? 0), out: a.out + (r.meta.usage?.output_tokens ?? 0) }),
    { in: 0, out: 0 },
  );
  const out = {
    run,
    model,
    detail,
    reasoningEffort: effort ?? null,
    promptVersion: ok[0]?.meta.promptVersion ?? null,
    date: new Date().toISOString(),
    failedCalls: results.length - ok.length,
    tokens,
    avgSeconds: ok.length ? +(ok.reduce((a, r) => a + r.meta.ms, 0) / ok.length / 1000).toFixed(1) : null,
    summary,
    bills: ok.map((r) => ({ bill_id: r.score.bill_id, correct: r.score.correct, total: r.score.total, mismatches: r.score.mismatches })),
  };
  const resultsDir = path.join(APP_ROOT, "evals/results");
  mkdirSync(resultsDir, { recursive: true });
  writeFileSync(path.join(resultsDir, `${run}.json`), JSON.stringify(out, null, 2) + "\n");
  console.log(`\nSaved evals/results/${run}.json (tokens in ${tokens.in}, out ${tokens.out}; avg ${out.avgSeconds}s/bill)`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
