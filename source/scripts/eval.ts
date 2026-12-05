/**
 * Extraction eval (record 006): run the first read on every golden bill and score it.
 *
 *   npm run eval                                   # all golden bills, default model
 *   npm run eval -- --bills KESC_0008,LESCO_0006   # a subset
 *   npm run eval -- --model gpt-6.2-astra --detail original --effort low
 *   npm run eval -- --rescore .cache/eval/<run>    # re-score saved extractions, no API calls
 *   npm run eval -- --verify                       # full pipeline (record 004): first read, second read, reconcile
 *   npm run eval -- --verify --degrade mild        # same on degraded copies (mild | harsh: low-res, blurred, tilted photos)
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
import { actualExtra, compareValue, pct, scoreBill, summarise, type BillScore, type Golden } from "../lib/eval";
import { verifyBill, type VerifiedExtraction } from "../lib/verify";
import sharp from "sharp";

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
    verify: { type: "boolean", default: false },
    degrade: { type: "string" },
    "reread-image": { type: "string" },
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

/**
 * Deterministic "bad phone photo" copies, so the effect of verification is measurable
 * on bills that a single read already gets right at full quality.
 *   mild:  65% resolution, light blur, 1° tilt, JPEG q55
 *   harsh: 45% resolution, blur, 1.5° tilt, JPEG q35 (mostly unreadable)
 */
const DEGRADE = {
  mild: { scale: 0.65, blur: 0.5, tilt: 1, quality: 55 },
  harsh: { scale: 0.45, blur: 0.8, tilt: 1.5, quality: 35 },
} as const;

async function degrade(img: Buffer, level: keyof typeof DEGRADE): Promise<Buffer> {
  const d = DEGRADE[level];
  const meta = await sharp(img).metadata();
  return sharp(img)
    .rotate()
    .flatten({ background: "#ffffff" })
    .resize(Math.round(meta.width! * d.scale))
    .blur(d.blur)
    .rotate(d.tilt, { background: "#ffffff" })
    .jpeg({ quality: d.quality })
    .toBuffer();
}

type Result = { score: BillScore; firstScore?: BillScore; meta: Extraction["meta"]; verified?: VerifiedExtraction };

async function main() {
  if (args.degrade && !(args.degrade in DEGRADE)) throw new Error(`--degrade must be one of: ${Object.keys(DEGRADE).join(", ")}`);
  const goldens = loadGoldens();
  if (!goldens.length) throw new Error("No golden files found.");

  const model = args.model ?? getModel("extract");
  const detail = args.detail as ImageDetail;
  const effort = args.effort as ExtractOptions["reasoningEffort"];
  const run =
    args.rescore ? path.basename(args.rescore) :
    [new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"), model, detail, effort, args.verify && "verify", args.degrade && `degraded-${args.degrade}`, args["reread-image"] && `reread-${args["reread-image"]}`, args.label]
      .filter(Boolean)
      .join("_");
  const cacheDir = args.rescore ? path.resolve(args.rescore) : path.join(APP_ROOT, ".cache/eval", run);
  mkdirSync(cacheDir, { recursive: true });

  console.log(`Run ${run}: ${goldens.length} bills${args.rescore ? " (re-scoring saved extractions)" : ""}\n`);

  const results = await pool(goldens, Number(args.concurrency), async (g): Promise<Result | null> => {
    const cached = path.join(cacheDir, `${g.bill_id}.json`);
    let saved: Extraction | VerifiedExtraction;
    if (args.rescore) {
      saved = JSON.parse(readFileSync(cached, "utf8"));
    } else {
      try {
        let image: Buffer = readFileSync(path.join(REPO_ROOT, g.image));
        if (args.degrade) image = await degrade(image, args.degrade as keyof typeof DEGRADE);
        const opts = { detail, reasoningEffort: effort, providerHint: providerFromFileName(g.image) };
        saved = args.verify
          ? await verifyBill(image, { ...opts, extractModel: model, rereadImage: args["reread-image"] as "original" | "enhanced" | undefined })
          : await extractBill(image, { ...opts, model });
      } catch (err) {
        console.log(`  ${g.bill_id}: ERROR ${err instanceof Error ? err.message : err}`);
        return null;
      }
      writeFileSync(cached, JSON.stringify(saved, null, 2));
    }

    if ("first" in saved) {
      const v = saved;
      const score = scoreBill(g, v.level1, actualExtra(v.bill));
      const firstScore = scoreBill(g, v.first.level1, actualExtra(v.first.bill));
      const disputes = v.reconciliation.fields
        .filter((f) => f.resolution !== "agreed")
        .map((f) => `${f.field}:${f.resolution}`)
        .join(" ");
      console.log(
        `  ${g.bill_id.padEnd(30)} first ${firstScore.correct}/${firstScore.total} → verified ${score.correct}/${score.total}  ${(v.meta.ms / 1000).toFixed(0)}s${v.meta.verified ? "" : " UNVERIFIED"}${disputes ? `  [${disputes}]` : ""}`,
      );
      return { score, firstScore, meta: v.first.meta, verified: v };
    }
    const score = scoreBill(g, saved.level1, actualExtra(saved.bill));
    console.log(`  ${g.bill_id.padEnd(30)} ${score.correct}/${score.total}  ${(saved.meta.ms / 1000).toFixed(0)}s`);
    return { score, meta: saved.meta };
  });

  const ok = results.filter((r): r is Result => r != null);
  const summary = summarise(ok.map((r) => r.score));

  console.log(`\nLevel 1 fields: ${summary.level1.correct}/${summary.level1.total} (${pct(summary.level1)})`);
  console.log(`All scored values (incl. history): ${summary.overall.correct}/${summary.overall.total} (${pct(summary.overall)})`);
  console.log(`Failed calls: ${results.length - ok.length}\n`);

  const verifiedRuns = ok.filter((r) => r.verified);
  let verification = null;
  if (verifiedRuns.length) {
    const firstSummary = summarise(verifiedRuns.map((r) => r.firstScore!));
    const fields = verifiedRuns.flatMap((r) => r.verified!.reconciliation.fields.map((f) => ({ bill: r.score.bill_id, ...f })));
    const golden = (bill: string) => goldens.find((g) => g.bill_id === bill)!;
    const disputes = fields
      .filter((f) => f.resolution !== "agreed")
      .map((f) => {
        const g = golden(f.bill).level1 as Record<string, unknown>;
        const scored = f.field in g;
        return {
          bill: f.bill,
          field: f.field,
          resolution: f.resolution,
          first: f.first,
          second: f.second,
          reread: f.reread,
          final: f.final,
          // correct = matches the golden value; null when the golden file doesn't score this field
          firstCorrect: scored ? compareValue(g[f.field], f.first) : null,
          finalCorrect: scored ? compareValue(g[f.field], f.final) : null,
        };
      });
    const byResolution: Record<string, number> = {};
    for (const f of fields) byResolution[f.resolution] = (byResolution[f.resolution] ?? 0) + 1;
    const lowOrMedium = fields.filter((f) => f.confidence !== "high");
    verification = {
      firstRead: firstSummary.level1,
      verified: summary.level1,
      byResolution,
      disputes,
      flagged: lowOrMedium.map((f) => ({ bill: f.bill, field: f.field, confidence: f.confidence, note: f.note ?? null })),
      otherDisagreements: verifiedRuns.flatMap((r) => r.verified!.reconciliation.otherDisagreements.map((o) => ({ bill: r.score.bill_id, ...o }))),
      rereadCalls: verifiedRuns.reduce((n, r) => n + r.verified!.rereads.length, 0),
      unverified: verifiedRuns.filter((r) => !r.verified!.meta.verified).map((r) => r.score.bill_id),
    };
    console.log(`Verification: Level 1 first read ${pct(firstSummary.level1)} (${firstSummary.level1.correct}/${firstSummary.level1.total}) → verified ${pct(summary.level1)} (${summary.level1.correct}/${summary.level1.total})`);
    console.log(`  Resolutions: ${JSON.stringify(byResolution)}; re-read calls ${verification.rereadCalls}; values outside Level 1 disputed ${verification.otherDisagreements.length}`);
    for (const d of disputes) {
      const mark = (ok: boolean | null) => (ok === null ? "?" : ok ? "✓" : "✗");
      console.log(`  ${d.bill} ${d.field}: ${JSON.stringify(d.first)}${mark(d.firstCorrect)} vs ${JSON.stringify(d.second)} → ${d.resolution} ${JSON.stringify(d.final)}${mark(d.finalCorrect)}`);
    }
    for (const o of verification.otherDisagreements)
      console.log(`  ${o.bill} ${o.field}: ${JSON.stringify(o.first)} vs ${JSON.stringify(o.second)} → ${o.resolution} ${JSON.stringify(o.final)}`);
    for (const f of lowOrMedium.filter((f) => f.resolution === "agreed")) console.log(`  flagged ${f.bill} ${f.field} (${f.confidence}): ${f.note}`);
    console.log("");
  }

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
    verify: args.verify,
    degraded: args.degrade ?? null,
    promptVersion: ok[0]?.meta.promptVersion ?? null,
    date: new Date().toISOString(),
    failedCalls: results.length - ok.length,
    tokens,
    avgSeconds: ok.length ? +(ok.reduce((a, r) => a + r.meta.ms, 0) / ok.length / 1000).toFixed(1) : null,
    summary,
    verification,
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
