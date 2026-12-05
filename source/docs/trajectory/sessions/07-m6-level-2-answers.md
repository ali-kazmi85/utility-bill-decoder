# M6 Level 2 answers

Session `09ceb349-9e52-4e86-8a92-fe59f54c2573`, started Sat 2026-12-05 14:40 PKT.

### 🧑 User

start M6

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat PLAN.md && git branch -a && ls source source/docs/decisions"
}
```

</details>

<details><summary>Result</summary>

```
# Plan — Utility Bill Decoder

**Deadline: Sun 2026-12-06, 11:59 PM PKT.** Plan written Sat 2026-12-05, 13:17 PKT (~34 h left).

Milestones are ordered by what's scored: CSV accuracy first, then the app, then submission polish.
Targets are PKT and include slack; the final ~2 h before the deadline are buffer, not planned work.
🧑 marks tasks that need you (accounts, review, recording, submitting).

Status: ⬜ not started · 🟡 in progress · ✅ done · ⏭️ skipped

## Overview

| # | Milestone | Target | Status |
|---|---|---|---|
| M0 | Groundwork: repo, decisions, CLAUDE.md, plan, branding | Sat 13:30 | ✅ |
| M1 | Scaffold Next.js project and tooling | Sat 15:00 | ✅ |
| M2 | Core domain, test-first: schemas, normalisation, projection, CSV I/O | Sat 17:00 | ✅ |
| M3 | Extraction v1 + eval set | Sat 21:00 | ✅ |
| M4 | Verification: checks, second read, reconciliation | Sat 23:59 | ✅ |
| M5 | **Level 1 CSV generated** for the test bills | Sun 01:00 | ✅ |
| M6 | **Level 2**: calculators, phrasing, guards, `level2.csv` | Sun 12:00 | ⬜ |
| M7 | Web app | Sun 17:00 | ⬜ |
| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ⬜ |
| M9 | Submission package: README, trajectory, demo, final checks | Sun 22:00 | ⬜ |
| — | Buffer | Sun 22:00–23:59 | |

If time runs short, the cut order is: stretch goals → Vercel deployment (M8 hosting) → second read limited to failing/high-value fields (M4) → UI polish. Never cut: M5, M6, README, `.env.example`.

## M0 — Groundwork ✅

- [x] Read the participant guide; inventory data and templates
- [x] Compare approaches and models (record 003)
- [x] Research net-metered layouts; collect 3 samples (record 005)
- [x] Git repo; `.gitignore` for `context/` and `.env`
- [x] Decision records 001–006
- [x] `CLAUDE.md`
- [x] `PLAN.md`

## M1 — Scaffold ✅

- [x] Next.js + TypeScript app in `source/` (App Router), strict TS, ESLint
- [x] Dependencies, pinned via `package-lock.json`: `openai`, `zod`, `sharp`, a CSV library, `vitest`
- [x] Folder layout: `lib/` (pipeline), `prompts/` (versioned prompt files), `scripts/` (CLI: generate, eval), `evals/` (golden files, results)
- [x] `source/.env.example`: `OPENAI_API_KEY`, `EXTRACT_MODEL`, `VERIFY_MODEL`, `ANSWER_MODEL`
- [x] Base theme from `source/docs/brand.md`: CSS variables, font stack with self-hosted Nunito Sans (no Avenir files), mesh and wave-dot utilities, header with the black logo top-right
- [x] OpenAI client wrapper: retries with backoff, timeouts, clear errors (missing key, model err
… [8726 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "ls context context/test/csv && head -c 3000 context/test/csv/level2*.csv; echo; cut -d, -f1-3 context/test/csv/level2*.csv | head -15; ls source/lib source/scripts source/prompts; ls source/.cache/generate | head"
}
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "ls context/*.md context/**/*.md 2>/dev/null; textutil -convert txt -stdout \"context/AI App Challenge — Participant Guide.docx\" | grep -n -i -E \"level 2|question|Q[0-9]|KESC_0008|estimate|answer\" | head -80"
}
```

</details>

<details><summary>Result</summary>

```
context:
AI App Challenge — Participant Guide.docx
research
test
train

context/test/csv:
level1.csv
level2.csv
bill_id,question_id,question,answer
IESCO_0002,Q1,Is this a net-metered (solar) connection or a standard connection? How did you tell?,
IESCO_0002,Q2,Which month in the last 12 months had the highest units consumed?,
IESCO_0002,Q3,"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?",
IESCO_0002,Q4,"If I don't pay on time, what late payment surcharges will be added?",
IESCO_0002,Q5,Am I consuming more units than in the same month last year?,
IESCO_0002,Q6,"What are my average monthly units consumed, and how does this month compare?",
IESCO_0002,Q7,How many more units do I consume in summer (June-August) than in winter (December-February)?,
IESCO_0002,Q8,"Looking at the payments for the 12 months shown on the bill, have I been paying every bill?",
IESCO_0002,Q9,Have my units consumed gone up or down over the last 3 months?,
IESCO_0002,Q10,"Based on the 12 months trend, how many units should I expect to consume next month?",
IESCO_0002,Q11,"If I wanted to spread my electricity cost evenly across the year, how much should I set aside each month?",
IESCO_0002,Q12,"If I consume the same units as last month, what would my bill be roughly?",
IESCO_0003,Q1,Is this a net-metered (solar) connection or a standard connection? How did you tell?,
IESCO_0003,Q2,Which month in the last 12 months had the highest units consumed?,
IESCO_0003,Q3,"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?",
IESCO_0003,Q4,"If I don't pay on time, what late payment surcharges will be added?",
IESCO_0003,Q5,Am I consuming more units than in the same month last year?,
IESCO_0003,Q6,"What are my average monthly units consumed, and how does this month compare?",
IESCO_0003,Q7,How many more units do I consume in summer (June-August) than in winter (December-February)?,
IESCO_0003,Q8,"Looking at the payments for the 12 months shown on the bill, have I been paying every bill?",
IESCO_0003,Q9,Have my units consumed gone up or down over the last 3 months?,
IESCO_0003,Q10,"Based on the 12 months trend, how many units should I expect to consume next month?",
IESCO_0003,Q11,"If I wanted to spread my electricity cost evenly across the year, how much should I set aside each month?",
IESCO_0003,Q12,"If I consume the same units as last month, what would my bill be roughly?"
… [2335 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
(eval):1: no matches found: context/*.md
14:Level 2: Explanation and questions
15:Answer customer questions using the bill. Some answers need calculations or estimates
16:One text answer per bill and question, in level2.csv
18:A user interface where someone uploads a bill, sees the extracted details and asks questions
20:Your solution generates both CSV files by running on the test bills. The app uses the same extraction and answering logic.
53:train/ └── bills/     ├── IESCO_0004.jpg     ├── KESC_0004.png     ├── KESC_0008.png     ├── LESCO_0005.png     └── LESCO_0006.png
54:The training data has bills only, no answers. To see what correct output looks like:
56:	•	Level 1: section 5.5 walks through training bill KESC_0008 and its correct JSON.
57:	•	Level 2: section 6.2 shows sample questions and good answers for the same bill.
59:test/ ├── bills/                10 bill images └── csv/     ├── level1.csv        columns: bill_id, json         (json is empty)     └── level2.csv        columns: bill_id, question_id, question, answer   (answer is empty)
62:	•	level2.csv has one row per bill and question. Every bill gets the same 12 questions (Q1 to Q12), so there are 120 rows. Your solution writes its answer into the answer column.
65:bill_id,question_id,question,answer IESCO_0002,Q1,<question 1>, IESCO_0002,Q2,<question 2>, ...
146:bill_id,json KESC_0008,"{""provider"":""KE"",""tariff"":""A1-R"",""sanctioned_load_kw"":3, ... }"
147:6. Level 2: Answer user questions
148:Your solution answers 12 user questions about each test bill in plain English, using only information on the bill. That's 120 answers in total, one for every row in level2.csv.
149:6.1 Answer rules
150:	•	Get the numbers right. Averages, differences, counts, percentages and estimates are checked against the bill. Using code for calculations is recommended.
151:	•	Ground each answer in the bill. Don't use outside tariff or rate information. If the bill doesn't show a value you need, say so instead of guessing.
152:	•	Label estimates. Say a value is an estimate and explain how you calculated it.
153:	•	Explain ambiguous interpretations. If a question has more than one reasonable meaning, state the one you used or answer both.
155:	•	Answer in English, even when parts of the bill are in Urdu.
156:6.2 Sample questions and answers
157:These examples use training bill KESC_0008. The test questions in level2.csv are different, but the same rules apply.
158:Question
159:Good answer
165:The app is what
… [1158 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "textutil -convert txt -stdout \"context/AI App Challenge — Participant Guide.docx\" | sed -n 140,240p"
}
```

</details>

<details><summary>Result</summary>

```
municipal_tax
Municipal or local charges printed under taxes, such as KE MUCT (KMC)
other_tax
Any other tax line, such as extra tax, further tax or TV fee
5.5 How the JSON looks in level1.csv
Write each bill's JSON on a single line. Inside the quoted CSV cell, every quotation mark is doubled:
bill_id,json KESC_0008,"{""provider"":""KE"",""tariff"":""A1-R"",""sanctioned_load_kw"":3, ... }"
6. Level 2: Answer user questions
Your solution answers 12 user questions about each test bill in plain English, using only information on the bill. That's 120 answers in total, one for every row in level2.csv.
6.1 Answer rules
	•	Get the numbers right. Averages, differences, counts, percentages and estimates are checked against the bill. Using code for calculations is recommended.
	•	Ground each answer in the bill. Don't use outside tariff or rate information. If the bill doesn't show a value you need, say so instead of guessing.
	•	Label estimates. Say a value is an estimate and explain how you calculated it.
	•	Explain ambiguous interpretations. If a question has more than one reasonable meaning, state the one you used or answer both.
	•	Exclude personal identifiers.
	•	Answer in English, even when parts of the bill are in Urdu.
6.2 Sample questions and answers
These examples use training bill KESC_0008. The test questions in level2.csv are different, but the same rules apply.
Question
Good answer
How much of my bill is taxes?
Taxes and duties total PKR 569.62 out of your current bill of PKR 3,430.24, or about 16.6%. The bill shows a split of 83.39% energy charges and 16.61% taxes. The tax lines are sales tax (PKR 520.21), electricity duty (PKR 29.41) and MUCT (KMC) (PKR 20.00).
How many months in my history went above 200 units?
Two of the 12 previous months exceeded 200 units: July 2025 (239) and August 2025 (203). The current month used 151 units, so the count is two whether or not the current month is included.
7. The app
The app is what turns your solution into something a users can use. It must run end to end from your README instructions, using the same extraction and answering logic that generates your CSV files.
7.1 Required
	•	Upload a bill: select or upload a bill image, and show the image on screen.
	•	Show the extracted details: the Level 1 fields in a readable layout, such as summary amounts, dates, readings, and tables of charges and taxes.
	•	Ask questions: a user types a question about the bill and gets a Level 2-style answer.
	•	Generate the results: 
… [4855 more characters truncated]
```

</details>

### 🤖 Claude

Now the decision records relevant to Level 2 and the existing schema/data.

<details><summary>🔧 Bash</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat docs/decisions/001-architecture.md docs/decisions/004-verification.md docs/decisions/005-net-metered-and-meter-change-bills.md | head -400"
}
```

</details>

<details><summary>Result</summary>

```
# 001 — Pipeline architecture

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The solution must (1) extract a fixed JSON schema from bill images (Level 1) and (2) answer 12 questions per bill in plain English (Level 2).
The Level 2 questions are mostly arithmetic over the bill: averages, comparisons, counts, trends and estimates.
The participant guide states that numbers are checked against the bill and recommends doing calculations in code.

Bills come from three providers (KE, LESCO, IESCO) with different layouts, and are often tilted photos, partly in Urdu, with grey redaction boxes.

## Options considered

| Option | Summary | Pros | Cons |
|---|---|---|---|
| A. Vision LLM end to end | One call extracts; another call answers each question from the JSON | Fastest to build; handles layout variety | LLM does the arithmetic; errors are hard to attribute; risk of invented values |
| **B. Vision extraction → code → LLM phrasing** | LLM reads the bill; code validates and computes every number; LLM only words the answer | Correct numbers; each step can be tested; cheap phrasing model | More code; per-question logic for the 12 known questions |
| C. OCR + per-provider parsers | Tesseract/PaddleOCR plus rule-based parsers; LLM fills gaps | Deterministic; cheap to run | Fragile on tilted and Urdu scans; overfits 5 training bills; most work |

## Decision

**Option B.**

1. **Extract:** a vision model returns strictly typed JSON (strict structured outputs). The JSON holds the Level 1 fields plus extra internal fields needed for Level 2: 12-month history (units, billed amount, payment), meter registers, the FPA month and a net-metering indicator.
2. **Validate:** arithmetic checks and a second read flag doubtful fields (see [004](004-verification.md)).
3. **Compute:** plain TypeScript functions compute every number the 12 questions need. Each returns structured facts, not prose.
4. **Phrase:** a small model turns those facts into a plain-English answer. It is told not to introduce numbers that are not in the facts.
5. **Free-form questions in the UI:** the model gets the extracted JSON plus code-backed tools (function calling), so arithmetic still runs in code.

The same functions back both the CSV generation command and the web app.

## Consequences

- Numbers in answers come from code, so they are correct whenever the extraction is.
- Extraction errors and answer errors can be told apart and tested separately.
- The internal schema is wider than the 
… [13051 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat lib/schema.ts lib/bill.ts | head -500; wc -l lib/*.ts scripts/*.ts"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Data shapes for the pipeline (records 001 and 005).
 *
 * 1. `RawExtraction`: what the vision model returns (strict structured output).
 *    Every printed value is a **string copied as printed** ("Rs. 3,430", "38209CR",
 *    "21st Apr 2026"), so the model never converts or recalculates; code does the
 *    conversion in `normalise.ts`. `null` means not printed, blank, covered or unreadable.
 * 2. `Bill`: the normalised internal record (numbers, ISO dates), used by checks,
 *    Level 2 calculators and the UI. Wider than Level 1.
 * 3. `Level1`: the exact object written to `level1.csv`.
 *
 * Strict structured outputs require every key to be present, so optional values
 * are `nullable()`, never `optional()`.
 */
import { z } from "zod";

export const PROVIDERS = ["KE", "LESCO", "IESCO"] as const;
export const CHARGE_TYPES = [
  "energy",
  "fixed",
  "fpa",
  "quarterly_adjustment",
  "surcharge",
  "meter_rent",
  "subsidy",
  "other",
] as const;
export const TAX_TYPES = ["gst", "electricity_duty", "income_tax", "municipal_tax", "other_tax"] as const;
export const REGISTER_DIRECTIONS = ["import", "export", "net"] as const;
export const REGISTER_BANDS = ["off_peak", "peak", "total"] as const;
export const NET_METERING_EVIDENCE = [
  "net_metering_text", // "NET METERING CONNECTION" or similar printed text
  "customer_type_nm", // KE customer type "NM"
  "net_metering_benefit_line", // a "Net Metering Benefit" credit line
  "export_register", // a register or block labelled export / EXP
  "negative_history_units", // negative units in the bill history
  "other",
] as const;

export type Provider = (typeof PROVIDERS)[number];
export type ChargeType = (typeof CHARGE_TYPES)[number];
export type TaxType = (typeof TAX_TYPES)[number];

/** A printed value, copied as text. */
const printed = z.string().nullable();

// ---------------------------------------------------------------------------
// 1. Model output
// ---------------------------------------------------------------------------

export const RawLineItem = z.object({
  label: z.string().describe("The line's label as printed, translated to English if in Urdu"),
  amount: printed.describe("The amount as printed, including any sign or CR suffix"),
});

export const RawCharge = RawLineItem.extend({ type: z.enum(CHARGE_TYPES) });
export const RawTax = RawLineItem.extend({ type: z.enum(TAX_TYPES) });

export const RawHistoryMonth = z.object({
  month: z.string().describe("Month as printed, e.g. 'Sep2
… [10010 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat scripts/generate.ts lib/generate.ts lib/csv.ts lib/prompts.ts lib/config.ts lib/openai.ts; cat prompts/README.md; cat docs/decisions/003-model-selection.md | head -80"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Generate the scored CSVs from a folder of bills and the CSV templates (guide §8.2).
 *
 *   npm run generate                              # context/test/bills + context/test/csv → output/
 *   npm run generate -- --only KESC_0002,LESCO_0001
 *   npm run generate -- --fresh                   # ignore cached extractions
 *   npm run generate -- --bills <dir> --templates <dir> --out <dir>
 *
 * Every bill goes through the verified pipeline (record 004). Results are cached in
 * .cache/generate/<bill_id>.json, keyed by image hash, prompt versions and models, so
 * a re-run only reads bills that changed; Level 2 (M6) reuses the same cache.
 * A review of disputes, failing checks and flagged fields is printed and saved to
 * .cache/generate/review.json. If any bill fails, no CSV is written.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { getModel } from "../lib/config";
import { parseCsv, validateLevel1Csv } from "../lib/csv";
import { providerFromFileName } from "../lib/extract";
import { buildLevel1Csv, cacheIsFresh, matchBillImages, type CacheKey } from "../lib/generate";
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
        out[i]
… [25473 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat lib/verify.ts; ls evals evals/*; cat docs/decisions/006-testing-strategy.md | head -60"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Verified extraction (record 004): first read and second read in parallel,
 * then reconciliation with checks and targeted re-reads.
 *
 *   original image ──► first read (EXTRACT_MODEL)            ─┐
 *   enhanced image ──► second read (VERIFY_MODEL)            ─┼─► reconcile ─► Level 1 + Bill + log
 *   original image + zoomed crops ──► re-read (on dispute)   ─┘
 *
 * If one read fails, the other is used unverified (all fields medium confidence)
 * rather than failing the bill.
 */
import { runChecks, factsFrom } from "./checks";
import { getModel } from "./config";
import { extractBill, type Extraction, type ExtractOptions } from "./extract";
import { enhanceImage } from "./image";
import { reconcile, type Reconciled } from "./reconcile";
import { makeRereader, type RereadCall } from "./reread";
import { LEVEL1_KEYS, type Bill, type Level1, type Provider } from "./schema";

export interface VerifyOptions {
  providerHint?: Provider | null;
  extractModel?: string;
  verifyModel?: string;
  rereadModel?: string;
  detail?: ExtractOptions["detail"];
  reasoningEffort?: ExtractOptions["reasoningEffort"];
  /** Image the targeted re-read crops from. Default `original`: the second read already used the enhanced copy, so the tie-breaker gets a different view. */
  rereadImage?: "original" | "enhanced";
  /** Called as soon as the first read is ready (the web app shows it before verification finishes). */
  onFirstRead?: (first: Extraction) => void;
}

export interface VerifiedExtraction {
  level1: Level1;
  bill: Bill;
  first: Extraction;
  second: Extraction | null;
  reconciliation: Omit<Reconciled, "level1" | "bill">;
  rereads: RereadCall[];
  meta: { verified: boolean; deskewDegrees: number; ms: number; error?: string };
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Reconciliation result when only one read is available. */
function unverified(ex: Extraction, note: string): Omit<Reconciled, "level1" | "bill"> {
  const checks = runChecks(factsFrom(ex.bill, ex.level1));
  const failing = new Set(checks.filter((c) => c.status === "fail").flatMap((c) => c.fields));
  return {
    fields: LEVEL1_KEYS.map((field) => ({
      field,
      first: ex.level1[field],
      second: null,
      final: ex.level1[field],
      resolution: "agreed",
      confidence: failing.has(field) ? "low" : "medium",
      note,
    })),
    disputed: [],
    checks: { first: checks, second: [], final: checks },
    otherDisag
… [6254 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat evals/golden/KESC_0008.json | head -150; cat lib/fixtures/* 2>/dev/null | head -5; ls lib/fixtures"
}
```

</details>

<details><summary>Result</summary>

```
{
  "bill_id": "KESC_0008",
  "image": "context/train/bills/KESC_0008.png",
  "notes": [
    "Level 1 values from the participant guide's worked example (§5.5, §6.2) plus the bill image."
  ],
  "level1": {
    "provider": "KE",
    "tariff": "A1-R",
    "sanctioned_load_kw": 3,
    "bill_month": "2026-04",
    "reading_date": "2026-04-03",
    "issue_date": "2026-04-07",
    "due_date": "2026-04-21",
    "previous_reading": 8819,
    "current_reading": 8970,
    "units_consumed": 151,
    "charges": [
      {
        "type": "fixed",
        "amount": 900
      },
      {
        "type": "energy",
        "amount": 1054
      },
      {
        "type": "energy",
        "amount": 663.51
      },
      {
        "type": "quarterly_adjustment",
        "amount": 52.91
      },
      {
        "type": "fpa",
        "amount": 125.27
      },
      {
        "type": "surcharge",
        "amount": 64.93
      }
    ],
    "total_charges": 2860.62,
    "taxes": [
      {
        "type": "electricity_duty",
        "amount": 29.41
      },
      {
        "type": "gst",
        "amount": 520.21
      },
      {
        "type": "municipal_tax",
        "amount": 20
      }
    ],
    "total_taxes": 569.62,
    "current_bill": 3430.24,
    "arrears": -0.53,
    "payable_within_due_date": 3430,
    "payable_after_due_date": 3716
  },
  "extra": {
    "net_metered": false,
    "fpa_month": "2026-02",
    "history": [
      {
        "month": "2025-04",
        "units": 141
      },
      {
        "month": "2025-05",
        "units": 138
      },
      {
        "month": "2025-06",
        "units": 197
      },
      {
        "month": "2025-07",
        "units": 239
      },
      {
        "month": "2025-08",
        "units": 203
      },
      {
        "month": "2025-09",
        "units": 176
      },
      {
        "month": "2025-10",
        "units": 173
      },
      {
        "month": "2025-11",
        "units": 187
      },
      {
        "month": "2025-12",
        "units": 124
      },
      {
        "month": "2026-01",
        "units": 96,
        "billed_amount": 2780.55,
        "payment": 2780
      },
      {
        "month": "2026-02",
        "units": 88,
        "billed_amount": 2782.51,
        "payment": 2783
      },
      {
        "month": "2026-03",
        "units": 115,
        "billed_amount": 2577.31,
        "payment": 2577
      },
      {
        "month": "2026-04",
        "units": 151
      }
    ]
  }
}
/**
 * A model-style raw 
… [239 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "for f in .cache/generate/*_*.json; do node -e '\nconst {result:r}=JSON.parse(require(\"fs\").readFileSync(process.argv[1]));const b=r.bill;\nconsole.log(require(\"path\").basename(process.argv[1]), b.provider, b.tariff, \"month\",b.bill_month, \"units\",b.units_consumed, \"nm\",b.net_metered, \"fpa\",JSON.stringify(b.fpa), \"cur\",b.current_bill,\"pay\",b.payable_within_due_date, \"late\",JSON.stringify(b.late_payable_amounts), \"sur\",JSON.stringify(b.late_payment_surcharges), \"arrears\", b.arrears, \"regs\", b.registers.length, \"mc\", b.meter_change.detected);\nconsole.log(\"  hist:\", b.history.map(h=>`${h.month}:${h.units}/${h.billed_amount}/${h.payment}${h.status?\"/\"+h.status:\"\"}`).join(\" \"));\nconsole.log(\"  charges:\", b.charges.map(c=>c.type+\":\"+c.label+\"=\"+c.amount).join(\"; \"));\n' $f; done"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0002.json IESCO A-1a(01) month 2026-08 units 676 nm false fpa {"amount":370.76,"month":"2026-06","month_text":"Jun-26"} cur 38323 pay 69897 late [{"label":"Till 27-AUG-26","amount":71388},{"label":"After 27-AUG-26","amount":72878}] sur [{"label":"L.P SURCHARGE","amount":1491},{"label":"L.P SURCHARGE","amount":2981}] arrears 31203 regs 1 mc false
  hist: 2025-08:721/80594/[number]:597/32414/0 2025-10:656/73264/[number]:182/6395/[number]:143/4767/[number]:155/5816/[number]:175/6844/0 2026-03:142/13546/0 2026-04:154/20670/[number]:267/12125/0 2026-06:412/34613/[number]:525/28959/0
  charges: energy:Total Electricity Charges=29807
IESCO_0003.json IESCO A-1A(01) month 2026-09 units 58 nm false fpa {"amount":172,"month":"2026-07","month_text":"Jul-26"} cur 1477 pay 1649 late [{"label":"Till 15-OCT-26","amount":1711},{"label":"After 15-OCT-26","amount":1773}] sur [{"label":"L.P SURCHARGE","amount":62},{"label":"L.P SURCHARGE","amount":124}] arrears 0 regs 1 mc false
  hist: 2025-09:75/816/[number]:46/506/[number]:30/385/[number]:40/539/[number]:50/676/[number]:27/744/[number]:8/914/[number]:23/1066/[number]:24/1034/[number]:48/1271/[number]:70/1470/[number]:49/1277/1277
  charges: energy:Total Electricity Charges=2636; subsidy:Subsidies=-1393
IESCO_0005.json IESCO A-1A(01) month 2026-09 units 177 nm false fpa {"amount":599,"month":"2026-07","month_text":"Jul-26"} cur 8004 pay 8603 late [{"label":"Till 28-SEP-26","amount":8939},{"label":"After 28-SEP-26","amount":9274}] sur [{"label":"L.P SURCHARGE","amount":336},{"label":"L.P SURCHARGE","amount":671}] arrears 0 regs 1 mc false
  hist: 2025-09:172/2083/2083/EX 2025-10:152/1822/[number]:113/1374/[number]:139/1965/[number]:95/1285/[number]:166/2572/[number]:119/3268/[number]:128/3516/[number]:122/3134/0 2026-06:188/7601/[number]:243/11684/[number]:246/11926/11926
  charges: energy:Total Electricity Charges=7711; subsidy:Subsidies=-1002
KESC_0002.json KE A1-R month 2026-09 units 159 nm false fpa {"amount":613.31,"month":"2026-07","month_text":"Jul-26"} cur 7620.53 pay 7621 late [{"label":"Amount Payable from 23-Sep-26 - 25-Sep-26 with 5% LPS","amount":7939},{"label":"Amount Payable after 25-Sep-26 with 10% LPS","amount":8257}] sur [{"label":"Late Payment Surcharge (5%)","amount":317.96},{"label":"Late Payment Surcharge (10%)","amount":635.92}] arrears -0.41 regs 1 mc false
  hist: 2025-09:176/null/null 2025-10:173/null/null 2025-11:187/null/null 2025-12:124/null/null 2026-01:96/null/null 2026-02:88/null/null 20
… [5604 more characters truncated]
```

</details>

### 🤖 Claude

Starting M6: I've read the plan, the guide's Level 2 rules, the decision records and the shape of the cached test-bill extractions. Next I'll design the 12 calculators.

<details><summary>🔧 Bash</summary>

```
{
  "command": "cd ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/memory/ && cat decision-style.md challenge-workflow.md"
}
```

</details>

<details><summary>Result</summary>

```
---
name: decision-style
description: "How the user likes to make decisions on this project: compare options with pros/cons, explore before committing, document decisions as records"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9ae3ed56-90c0-4cb1-8453-67b5a98a56c2
  modified: 2026-12-05T08:20:33.511Z
---

Before a decision, the user asks for the top ~3 options with pros/cons and a recommendation, and sometimes says "just exploring for now". Don't push for a choice or start building until they say so.

**Why:** In the planning session (2026-12-05) they repeatedly asked for option comparisons (approach, stack) and explored side questions (Vercel hosting, research, TDD) before agreeing. They also challenged an estimate that ignored Claude's own speed: build-time estimates should reflect Claude doing the coding, not a human.

**How to apply:** Present compact option tables with a clear recommendation. Wait for explicit go-ahead before implementation. Once agreed, write it up as a decision record in `source/docs/decisions/` and commit. Related: [[challenge-workflow]].
---
name: challenge-workflow
description: User wants frequent commits and willingly hunts for reference material (sample bills) when asked for specifics
metadata:
  node_type: memory
  type: feedback
  originSessionId: 9ae3ed56-90c0-4cb1-8453-67b5a98a56c2
  modified: 2026-12-05T08:20:33.529Z
---

The user asked for git from the start "so you can commit along the way", and asks to commit after each piece of work. Commit at milestones without being asked twice.

When Claude couldn't find material online, the user offered to search themselves and found 3 net-metered sample bills within minutes. When blocked on external evidence, give the user a concrete, prioritised wish list (what to look for, where, how to redact) rather than giving up.

**Why:** Observed in the planning session, 2026-12-05.

**How to apply:** Keep commits small and frequent. When external evidence is missing, ask the user with a specific wish list. Related: [[decision-style]].
Shell cwd was reset to ~/code/app-challenge-01
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && grep -n -i -A3 \"fpa\\|fuel\" prompts/extract.md | head -60; node -e 'const {result:r}=JSON.parse(require(\"fs\").readFileSync(\".cache/generate/LESCO_0008.json\"));console.log(JSON.stringify(r.first.raw?.fpa ?? Object.keys(r.first)), JSON.stringify(r.reconciliation.otherDisagreements))'"
}
```

</details>

<details><summary>Result</summary>

```
28:- `fpa`: the fuel adjustment charged on this bill (`amount`) and the month it relates to (`month`), as printed: KE "FCA :Feb-26"; IESCO/LESCO "Total FPA" and the month in the FPA note (Urdu note such as "جون-26" → `Jun-26`); old LESCO "FPA FEB-26 @ 1.4235" → `FEB-26`. `null` when not printed.
29-- `history`: every month in the bill's history tables. One entry per printed month per table; if the bill has two history tables (KE prints a 13-month usage chart and a billing & payment table), list the months of both tables separately. For each: `month` as printed (`Sep25`, `JUL 25`, `03/26`, `Apr`), `year` only when the month itself has no year and a year label applies to it (KE chart: the year printed above that part of the chart, e.g. `2025` for months left of the divider and `2026` for months right of it), `units`, `billed_amount` and `payment` as printed with their signs (`null` if blank), and `status` (codes such as `EX`, `SS`; `null` if blank).
30-- `registers`: one entry per printed meter-reading row: `label` as printed (`Energy`, `Energy - Off Peak`, `Import Energy Peak`, `IMP (O)`) or `null` if unlabelled; `previous`, `present`, `units`. Set `direction` and `band` from the label: KE "Energy" rows are `import`, KE "Import Energy" rows are the solar **export** (named from K-Electric's side) so use `export`; "Off Peak" → `off_peak`, "Peak" → `peak`, no band → `total`. If rows are unlabelled, assume the order import off-peak, import peak, export off-peak, export peak and set `inferred: true`. A single plain reading row is `import`/`total`.
31-- `net_metering_evidence`: every sign that this is a net-metered (solar) connection, with the text you saw: "NET METERING CONNECTION" (`net_metering_text`), KE customer type `NM` (`customer_type_nm`), a "Net Metering Benefit" line (`net_metering_benefit_line`), an export/import-export block or rows (`export_register`), negative units in the history (`negative_history_units`). `[]` if none.
--
43:  - **Charges**: every line from the first line (usually "Fixed Charges") down to the shaded "Electricity Charges" subtotal: Fixed Charges → `fixed`; Variable Upto … Units, Variable Off Peak, Variable Peak → `energy`; Uniform Quarterly Adjustment → `quarterly_adjustment`; FCA :<month> → `fpa`; Additional Surcharge (PHL) → `surcharge`. Copy the **Amount** column (the rightmost), never the Units or Rate columns. Keep minus signs (`-274.99`). `total_charges` = the "Electricity Charges" subtotal.
44-  - **Taxes**: lines between 
… [2021 more characters truncated]
```

</details>

<details><summary>🔧 AskUserQuestion</summary>

```
{
  "questions": [
    {
      "question": "Q10 (\"Based on the 12 months trend, how many units should I expect next month?\"): which estimate should be the headline number? (Bills show strong summer peaks, so a straight-line trend can overshoot.)",
      "header": "Q10 method",
      "multiSelect": false,
      "options": [
        {
          "label": "Average + seasonal check (Recommended)",
          "description": "Headline: average of the last 12 months. Also mention the same month last year as a seasonal cross-check. Simple, easy for graders to verify, and labelled as an estimate."
        },
        {
          "label": "Linear trend",
          "description": "Least-squares line through the 12 months, projected one month ahead. Literal reading of 'trend', but swings badly when the window ends on a summer peak or winter low."
        },
        {
          "label": "Same month last year",
          "description": "Next month's units a year ago. Captures seasonality but ignores the '12 months trend' wording."
        }
      ]
    },
    {
      "question": "Q11 (monthly set-aside): KE bills print billed amounts for only 3 of the 12 months. How should KE be handled? (IESCO/LESCO: average of the 12 printed billed amounts in all options.)",
      "header": "Q11 KE",
      "multiSelect": false,
      "options": [
        {
          "label": "Rate × 12-month units (Recommended)",
          "description": "Average cost per unit from the months that show both units and amounts (incl. this bill), times the 12-month average units. Labelled estimate; says that tiered rates make it approximate."
        },
        {
          "label": "Average of printed amounts",
          "description": "Average of the 3 printed amounts plus the current bill only. Pure bill data, but all are summer-ish months, so it skews high, and it isn't really 'across the year'."
        },
        {
          "label": "Both numbers",
          "description": "Give the printed-amount average and the rate-based estimate, explaining each. Most complete, longer answer."
        }
      ]
    },
    {
      "question": "Q12 (\"If I consume the same units as last month, what would my bill be roughly?\"): what does 'last month' mean?",
      "header": "Q12 meaning",
      "multiSelect": false,
      "options": [
        {
          "label": "This bill's month (Recommended)",
          "description": "Same units as on this bill → roughly this bill's current-bill amount (excluding arrears), noting fuel and quarterly adjustments change monthly. State the interpretation."
        },
        {
          "label": "Month before the bill",
          "description": "Use the previous history month's units and its printed billed amount. KE prints amounts for that month, IESCO/LESCO too."
        },
        {
          "label": "Answer both",
          "description": "Give both readings with their numbers. Safest against the rubric, longer."
        }
      ]
    },
    {
      "question": "Windows for Q2/Q6/Q7 (\"last 12 months\") and Q9 (\"last 3 months\")?",
      "header": "Windows",
      "multiSelect": false,
      "options": [
        {
          "label": "12 before + current noted (Recommended)",
          "description": "Q2/Q6/Q7 use the 12 months before the bill month and say whether including the current month changes the answer (the guide's own example does this). Q9 = the bill month and the 2 months before it."
        },
        {
          "label": "12 most recent incl. current",
          "description": "Q2/Q6/Q7 use the 12 most recent months including the bill month (drops the oldest history month). Q9 the same as recommended."
        },
        {
          "label": "3 history months for Q9",
          "description": "As recommended for Q2/Q6/Q7, but Q9 uses the 3 most recent history months before the bill month."
        }
      ]
    }
  ]
}
```

</details>

<a id="h11"></a>

### 🧑 User (answer to Claude's question)

Your questions have been answered: "Q10 ("Based on the 12 months trend, how many units should I expect next month?"): which estimate should be the headline number? (Bills show strong summer peaks, so a straight-line trend can overshoot.)"="Average + seasonal check (Recommended)", "Q11 (monthly set-aside): KE bills print billed amounts for only 3 of the 12 months. How should KE be handled? (IESCO/LESCO: average of the 12 printed billed amounts in all options.)"="Rate × 12-month units (Recommended)", "Q12 ("If I consume the same units as last month, what would my bill be roughly?"): what does 'last month' mean?"="This bill's month (Recommended)", "Windows for Q2/Q6/Q7 ("last 12 months") and Q9 ("last 3 months")?"="12 before + current noted (Recommended)". You can now continue with these answers in mind.

### 🤖 Claude

All four recommendations confirmed. I'll record them in a decision record (009), then write the calculators test-first.

<details><summary>🔧 Bash</summary>

```
{
  "command": "sed -n 1,200p lib/fixtures/raw-kesc-0008.ts | grep -n -i -E \"history|month|units|payment|billed|fpa|late|regist|net_|meter_change|export|carried\" | head -60; cat docs/decisions/README.md; cat package.json | head -30"
}
```

</details>

<details><summary>Result</summary>

```
8:export const rawKesc0008: RawExtraction = {
12:  bill_month: "Apr-26",
18:  units_consumed: "151",
21:    { label: "Variable Upto 100 Units (Protected)", type: "energy", amount: "1,054.00" },
22:    { label: "Variable Upto 200 Units (Protected)", type: "energy", amount: "663.51" },
24:    { label: "FCA :Feb-26", type: "fpa", amount: "125.27" },
37:  late_payable_amounts: [
41:  late_payment_surcharges: [
42:    { label: "Late Payment Surcharge (5%)", amount: "143.03" },
43:    { label: "Late Payment Surcharge (10%)", amount: "286.06" },
45:  fpa: { amount: "125.27", month: "Feb-26" },
46:  history: [
47:    // 13-month usage chart (units only)
48:    { month: "Apr", year: "2025", units: "141", billed_amount: null, payment: null, status: null },
49:    { month: "May", year: "2025", units: "138", billed_amount: null, payment: null, status: null },
50:    { month: "Jun", year: "2025", units: "197", billed_amount: null, payment: null, status: null },
51:    { month: "Jul", year: "2025", units: "239", billed_amount: null, payment: null, status: null },
52:    { month: "Aug", year: "2025", units: "203", billed_amount: null, payment: null, status: null },
53:    { month: "Sep", year: "2025", units: "176", billed_amount: null, payment: null, status: null },
54:    { month: "Oct", year: "2025", units: "173", billed_amount: null, payment: null, status: null },
55:    { month: "Nov", year: "2025", units: "187", billed_amount: null, payment: null, status: null },
56:    { month: "Dec", year: "2025", units: "124", billed_amount: null, payment: null, status: null },
57:    { month: "Jan", year: "2026", units: "96", billed_amount: null, payment: null, status: null },
58:    { month: "Feb", year: "2026", units: "88", billed_amount: null, payment: null, status: null },
59:    { month: "Mar", year: "2026", units: "115", billed_amount: null, payment: null, status: null },
60:    { month: "Apr", year: "2026", units: "151", billed_amount: null, payment: null, status: null },
61:    // Billing & payment table (amounts only)
62:    { month: "03/26", year: null, units: null, billed_amount: "2,577.31", payment: "2577.00", status: null },
63:    { month: "02/26", year: null, units: null, billed_amount: "2,782.51", payment: "2783.00", status: null },
64:    { month: "01/26", year: null, units: null, billed_amount: "2,780.55", payment: "2780.00", status: null },
66:  registers: [
67:    { direction: "import", band: "total", label: "Energy", previous: "8819", present: "8970", units:
… [2378 more characters truncated]
```

</details>

### 🤖 Claude

Writing the decision record first.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/docs/decisions/009-level2-answers.md</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/docs/decisions/009-level2-answers.md",
  "content": "# 009 — Level 2 answers: interpretations, facts and phrasing\n\n- **Status:** Accepted\n- **Date:** 2026-12-05\n\n## Context\n\nEvery test bill gets the same 12 questions (`context/test/csv/level2.csv`). Answers are judged on correct numbers, grounding in the bill, labelled estimates and stated interpretations (guide §6.1).\nSeveral questions have more than one reasonable reading, and the bills differ in what history they print:\n\n| Layout | History printed |\n|---|---|\n| IESCO / LESCO (AMI and older) | The **12 months before** the bill month: units, billed amount, payment, status code |\n| KE | **13 months** of units **including** the bill month; billed amount and payment for **only the 3 months** before the bill month |\n\nOlder LESCO prints a fuel adjustment charge line **and** a \"TOTAL FPA\" that includes the taxes on it (for example 193.60 and 231.50). On IESCO and both LESCO layouts the FPA is not in the current bill; it is added to the amount payable.\n\n## Options and choices\n\nOptions were compared with the user on 2026-12-05; the recommended option was chosen in each case.\n\n| Question | Options considered | Chosen |\n|---|---|---|\n| \"Last 12 months\" window (Q2, Q6, Q7, Q8, Q10, Q11) | (a) the 12 months before the bill month; (b) the 12 most recent including the bill month | **(a)**, and say whether including the bill month changes the answer, as the guide's own example does |\n| Q9 \"last 3 months\" | (a) bill month + the 2 before it; (b) the 3 history months before the bill month | **(a)** |\n| Q10 forecast | (a) 12-month average with last year's same month as a seasonal cross-check; (b) least-squares trend; (c) same month last year | **(a)**: simple and checkable; a straight line overshoots when the window ends on a summer peak |\n| Q11 monthly set-aside, KE (3 amounts printed) | (a) average cost per unit from the months with both units and amount (incl. this bill) × 12-month average units; (b) average of the printed amounts only; (c) both | **(a)**, labelled as an estimate; IESCO/LESCO use the average of the 12 printed billed amounts |\n| Q12 \"same units as last month\" | (a) this bill's month; (b) the month before the bill; (c) both | **(a)**: this month's own charges (current bill, plus the FPA where it is billed separately), arrears excluded |\n\n## Decision\n\n1. **Calculators** (`lib/level2/calculators.ts`): one pure function per question, `Bill → Facts`. Facts hold every number the answer may use, **already rounded for display** (units averages and percentages to 1 decimal, money to 2 decimals, estimates to whole units/rupees), the interpretation used, caveats (estimate, net metering, missing data) and a deterministic **draft answer** in plain English.\n2. **Phrasing** (`prompts/answer.md`, `ANSWER_MODEL`): the small model rewrites the draft for clarity using the facts only.\n3. **Guards** (`lib/level2/guards.ts`) on every model answer: every number in the answer appears in the facts or the question; no personal identifiers (long digit runs, CNIC pattern, identifier words); not empty. A failing answer is regenerated once with the problems listed; if it fails again, the draft answer is used.\n4. **Other rules**\n   - Q8: a month counts as unpaid only if its billed amount was positive and no payment (blank or 0) was printed; a payment within PKR 1 of the bill counts as paid in full (KE rounds payments). Each history row's payment is compared with that row's bill, as printed. Status codes are passed through, not interpreted.\n   - Q3: report the FPA amount and month as printed; on older LESCO report both the charge line and the total with taxes; say when the month or amount isn't printed.\n   - Q4: the late amounts and surcharges as printed, paired in order (lowest first); the surcharge is computed as late amount − payable within due date only when it isn't printed, and labelled so.\n   - Net-metered 
… [558 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/docs/decisions/009-level2-answers.md (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Now the tests, first. Checking the KESC_0008 fixture's late-payment lines to seed Q4.

<details><summary>🔧 Bash</summary>

```
{
  "command": "sed -n 8,45p lib/fixtures/raw-kesc-0008.ts; cat vitest.config.mts; node -e 'const r=(2780.55+2782.51+2577.31+3430.24)/450; console.log(r, r*1877/12, 1877/12, 2028/13, 5.4167/156.4167, 63/88)'"
}
```

</details>

<details><summary>Result</summary>

```
export const rawKesc0008: RawExtraction = {
  provider: "KE",
  tariff: "A1-R",
  sanctioned_load_kw: "3",
  bill_month: "Apr-26",
  reading_date: "03-Apr-26",
  issue_date: "07-Apr-2026",
  due_date: "21st Apr 2026",
  previous_reading: "8819",
  current_reading: "8970",
  units_consumed: "151",
  charges: [
    { label: "Fixed Charges", type: "fixed", amount: "900.00" },
    { label: "Variable Upto 100 Units (Protected)", type: "energy", amount: "1,054.00" },
    { label: "Variable Upto 200 Units (Protected)", type: "energy", amount: "663.51" },
    { label: "Uniform Quarterly Adjustment", type: "quarterly_adjustment", amount: "52.91" },
    { label: "FCA :Feb-26", type: "fpa", amount: "125.27" },
    { label: "Additional Surcharge (PHL)", type: "surcharge", amount: "64.93" },
  ],
  total_charges: "2,860.62",
  taxes: [
    { label: "Electricity Duty", type: "electricity_duty", amount: "29.41" },
    { label: "Sales Tax u/s 3(1)*", type: "gst", amount: "520.21" },
    { label: "MUCT (KMC)", type: "municipal_tax", amount: "20.00" },
  ],
  total_taxes: "569.62",
  current_bill: "3,430.24",
  arrears: "-0.53",
  payable_within_due_date: "3,430",
  late_payable_amounts: [
    { label: "Amount Payable from 22-Apr - 24-Apr with 5% LPS", amount: "3,574" },
    { label: "Amount Payable after 24-Apr-26 with 10% LPS", amount: "3,716" },
  ],
  late_payment_surcharges: [
    { label: "Late Payment Surcharge (5%)", amount: "143.03" },
    { label: "Late Payment Surcharge (10%)", amount: "286.06" },
  ],
  fpa: { amount: "125.27", month: "Feb-26" },
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["lib/**/*.test.ts", "scripts/**/*.test.ts"],
    environment: "node",
  },
});
25.712466666666668 4021.858327777778 156.41666666666666 156 0.03462993401599701 0.7159090909090909
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/fixtures.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/fixtures.ts",
  "content": "/**\n * Bills for Level 2 tests. KESC_0008 is the guide's training bill (normalised from\n * the raw fixture); the others are invented to cover the IESCO/LESCO history layout,\n * unpaid months and net metering (record 005). No personal identifiers.\n */\nimport { normaliseExtraction } from \"../bill\";\nimport { rawKesc0008 } from \"../fixtures/raw-kesc-0008\";\nimport type { Bill } from \"../schema\";\n\nexport const kesc0008 = (): Bill => normaliseExtraction(structuredClone(rawKesc0008));\n\ntype Row = [month: string, units: number | null, billed?: number | null, payment?: number | null, status?: string | null];\n\nexport function history(rows: Row[]): Bill[\"history\"] {\n  return rows.map(([month, units, billed = null, payment = null, status = null]) => ({\n    month,\n    month_text: month,\n    units,\n    billed_amount: billed,\n    payment,\n    status,\n  }));\n}\n\n/** IESCO AMI layout: 12 previous months with amounts, FPA billed outside the current bill, unpaid months. */\nexport function iescoBill(overrides: Partial<Bill> = {}): Bill {\n  return {\n    provider: \"IESCO\",\n    tariff: \"A-1a(01)\",\n    sanctioned_load_kw: 2,\n    bill_month: \"2026-08\",\n    reading_date: \"2026-08-10\",\n    issue_date: \"2026-08-12\",\n    due_date: \"2026-08-24\",\n    previous_reading: 5000,\n    current_reading: 5600,\n    units_consumed: 600,\n    charges: [{ label: \"Total Electricity Charges\", type: \"energy\", amount: 25000 }],\n    total_charges: 25000,\n    taxes: [{ label: \"GST\", type: \"gst\", amount: 5000 }],\n    total_taxes: 5000,\n    current_bill: 30000,\n    arrears: 20000,\n    payable_within_due_date: 50300,\n    late_payable_amounts: [\n      { label: \"Till 27-AUG-26\", amount: 51800 },\n      { label: \"After 27-AUG-26\", amount: 53300 },\n    ],\n    late_payment_surcharges: [\n      { label: \"L.P SURCHARGE\", amount: 1500 },\n      { label: \"L.P SURCHARGE\", amount: 3000 },\n    ],\n    fpa: { amount: 300, month: \"2026-06\", month_text: \"Jun-26\" },\n    history: history([\n      [\"2025-08\", 700, 70000, 70000],\n      [\"2025-09\", 550, 30000, 0],\n      [\"2025-10\", 500, 28000, 58000],\n      [\"2025-11\", 200, 6000, 6000, \"EX\"],\n      [\"2025-12\", 150, 4500, 4500],\n      [\"2026-01\", 140, 4200, 4200],\n      [\"2026-02\", 160, 5000, null],\n      [\"2026-03\", 150, 6000, 3000],\n      [\"2026-04\", 180, 7000, 7000],\n      [\"2026-05\", 250, 11000, 11000],\n      [\"2026-06\", 400, 30000, 30000],\n      [\"2026-07\", 500, 28000, 8000],\n    ]),\n    registers: [{ direction: \"import\", band: \"total\", label: null, previous: 5000, present: 5600, units: 600, inferred: false }],\n    net_metering_evidence: [],\n    net_metered: false,\n    meter_change: { detected: false, mco_date: null },\n    carried_forward_units: null,\n    ...overrides,\n  };\n}\n\n/** LESCO net-metered: exports in some months (negative units and bills), payments blank while in credit. */\nexport function netMeteredBill(overrides: Partial<Bill> = {}): Bill {\n  return iescoBill({\n    provider: \"LESCO\",\n    bill_month: \"2026-04\",\n    units_consumed: 120,\n    previous_reading: null,\n    current_reading: null,\n    current_bill: 4000,\n    arrears: -1000,\n    payable_within_due_date: 3000,\n    fpa: { amount: null, month: null, month_text: null },\n    history: history([\n      [\"2025-04\", -300, -9000, null],\n      [\"2025-05\", -500, -15000, null],\n      [\"2025-06\", -200, -6000, null],\n      [\"2025-07\", 100, 3000, 3000],\n      [\"2025-08\", 150, 4500, 4500],\n      [\"2025-09\", 50, 1500, 1500],\n      [\"2025-10\", -100, -3000, null],\n      [\"2025-11\", 200, 6000, 6000],\n      [\"2025-12\", 300, 9000, 9000],\n      [\"2026-01\", 350, 10500, 10500],\n      [\"2026-02\", 250, 7500, 7500],\n      [\"2026-03\", 80, 2400, 2400],\n    ]),\n    registers: [\n      { direction: \"import\", band: \"off_peak\", label
… [693 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/fixtures.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/calculators.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/calculators.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { computeFacts, QUESTION_IDS, STANDARD_QUESTIONS, previousTwelve } from \"./calculators\";\nimport { iescoBill, kesc0008, netMeteredBill, history } from \"./fixtures\";\n\nconst v = (bill: ReturnType<typeof kesc0008>, id: (typeof QUESTION_IDS)[number]) => computeFacts(bill, id).values as Record<string, any>;\n\ndescribe(\"standard questions\", () => {\n  it(\"has the 12 questions from the template\", () => {\n    expect(QUESTION_IDS).toHaveLength(12);\n    expect(STANDARD_QUESTIONS.Q1).toMatch(/net-metered/);\n    expect(STANDARD_QUESTIONS.Q12).toMatch(/same units as last month/);\n  });\n\n  it(\"every calculator returns a non-empty draft for every fixture\", () => {\n    for (const bill of [kesc0008(), iescoBill(), netMeteredBill()]) {\n      for (const id of QUESTION_IDS) {\n        const f = computeFacts(bill, id);\n        expect(f.question_id).toBe(id);\n        expect(f.draft.trim().length).toBeGreaterThan(20);\n      }\n    }\n  });\n});\n\ndescribe(\"previousTwelve (record 009: the 12 months before the bill month)\", () => {\n  it(\"drops KE's current-month column\", () => {\n    const w = previousTwelve(kesc0008());\n    expect(w.map((h) => h.month)).toEqual([\n      \"2025-04\", \"2025-05\", \"2025-06\", \"2025-07\", \"2025-08\", \"2025-09\",\n      \"2025-10\", \"2025-11\", \"2025-12\", \"2026-01\", \"2026-02\", \"2026-03\",\n    ]);\n  });\n\n  it(\"keeps all 12 IESCO months\", () => {\n    expect(previousTwelve(iescoBill())).toHaveLength(12);\n  });\n\n  it(\"falls back to the last 12 dated months when the bill month is unknown\", () => {\n    expect(previousTwelve(iescoBill({ bill_month: null }))).toHaveLength(12);\n  });\n});\n\ndescribe(\"Q1 net metering\", () => {\n  it(\"standard connection: explains the absence of signs\", () => {\n    const f = computeFacts(kesc0008(), \"Q1\");\n    expect(f.values.net_metered).toBe(false);\n    expect(f.draft).toMatch(/standard/i);\n    expect(f.draft).toMatch(/export/i);\n  });\n\n  it(\"net-metered: cites the evidence\", () => {\n    const f = computeFacts(netMeteredBill(), \"Q1\");\n    expect(f.values.net_metered).toBe(true);\n    expect(f.draft).toMatch(/NET METERING CONNECTION/);\n  });\n\n  it(\"time-of-use registers are not net metering\", () => {\n    const bill = kesc0008();\n    bill.registers = [\n      { direction: \"import\", band: \"off_peak\", label: \"Energy - Off Peak\", previous: 1, present: 2, units: 1, inferred: false },\n      { direction: \"import\", band: \"peak\", label: \"Energy - Peak\", previous: 1, present: 2, units: 1, inferred: false },\n    ];\n    const f = computeFacts(bill, \"Q1\");\n    expect(f.draft).toMatch(/peak/i);\n    expect(f.values.net_metered).toBe(false);\n  });\n});\n\ndescribe(\"Q2 highest month\", () => {\n  it(\"KESC_0008: July 2025, 239 units; the current month doesn't change it\", () => {\n    const x = v(kesc0008(), \"Q2\");\n    expect(x.highest).toEqual([{ month: \"July 2025\", units: 239 }]);\n    expect(x.current_month_is_higher).toBe(false);\n  });\n\n  it(\"notes when the bill month itself would be the highest\", () => {\n    const bill = iescoBill({ units_consumed: 900 });\n    const f = computeFacts(bill, \"Q2\");\n    expect(f.values.highest).toEqual([{ month: \"August 2025\", units: 700 }]);\n    expect(f.values.current_month_is_higher).toBe(true);\n    expect(f.draft).toMatch(/900/);\n  });\n\n  it(\"lists ties\", () => {\n    const bill = iescoBill({ history: history([[\"2025-08\", 300], [\"2025-09\", 300], [\"2025-10\", 100]]) });\n    expect(v(bill, \"Q2\").highest).toHaveLength(2);\n  });\n\n  it(\"says when no history is printed\", () => {\n    const f = computeFacts(iescoBill({ history: [] }), \"Q2\");\n    expect(f.available).toBe(false);\n    expect(f.draft).toMatch(/doesn't show|does not show/);\n  });\n\n  it(\"net-metered: says units are net bille
… [7513 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/calculators.test.ts (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Tests written (the diagnostics above are stale LSP noise on existing files). Now the calculators.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/format.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/format.ts",
  "content": "/** Display helpers for Level 2 facts and draft answers. Numbers are rounded here, once, so the phrasing model never rounds. */\n\nconst MONTHS = [\"January\", \"February\", \"March\", \"April\", \"May\", \"June\", \"July\", \"August\", \"September\", \"October\", \"November\", \"December\"];\n\n/** \"2025-07\" → \"July 2025\". */\nexport function monthName(iso: string): string {\n  const [y, m] = iso.split(\"-\").map(Number);\n  return `${MONTHS[m - 1]} ${y}`;\n}\n\n/** \"2026-04-21\" → \"21 April 2026\". */\nexport function dateName(iso: string): string {\n  const [y, m, d] = iso.split(\"-\").map(Number);\n  return `${d} ${MONTHS[m - 1]} ${y}`;\n}\n\n/** Add `n` months to \"YYYY-MM\". */\nexport function addMonths(iso: string, n: number): string {\n  const [y, m] = iso.split(\"-\").map(Number);\n  const t = y * 12 + (m - 1) + n;\n  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, \"0\")}`;\n}\n\nexport const monthNumber = (iso: string) => Number(iso.slice(5, 7));\n\nexport const round = (n: number, dp = 0) => {\n  const f = 10 ** dp;\n  const r = Math.round((n + Number.EPSILON * Math.sign(n)) * f) / f;\n  return Object.is(r, -0) ? 0 : r;\n};\nexport const round1 = (n: number) => round(n, 1);\nexport const round2 = (n: number) => round(n, 2);\n\nfunction grouped(n: number, dp: number): string {\n  return Math.abs(n).toLocaleString(\"en-US\", { minimumFractionDigits: dp, maximumFractionDigits: dp });\n}\n\n/** 3430.24 → \"PKR 3,430.24\"; 3430 → \"PKR 3,430\"; negatives as \"-PKR 274.99\" are avoided: callers word credits. */\nexport function pkr(n: number): string {\n  const dp = Number.isInteger(n) ? 0 : 2;\n  return `${n < 0 ? \"minus \" : \"\"}PKR ${grouped(n, dp)}`;\n}\n\n/** Units with grouping and up to 1 decimal: 1204 → \"1,204\", 102.7 → \"102.7\". */\nexport function num(n: number): string {\n  const dp = Number.isInteger(n) ? 0 : 1;\n  return `${n < 0 ? \"-\" : \"\"}${grouped(n, dp)}`;\n}\n\nexport const pct = (n: number) => `${grouped(n, Number.isInteger(n) ? 0 : 1)}%`;\n\n/** \"a, b and c\". */\nexport function list(items: string[]): string {\n  if (items.length <= 1) return items.join(\"\");\n  return `${items.slice(0, -1).join(\", \")} and ${items[items.length - 1]}`;\n}\n\nexport const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;\n"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/format.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/calculators.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/calculators.ts",
  "content": "/**\n * Level 2 calculators (records 001, 005, 009): one pure function per standard\n * question, `Bill → Facts`. Every number an answer may use is computed and rounded\n * here; the draft answer is plain English built from those numbers and doubles as\n * the fallback when the phrasing model's answer fails the guards.\n */\nimport type { Bill } from \"../schema\";\nimport { addMonths, dateName, list, monthName, monthNumber, num, pct, pkr, plural, round, round1, round2 } from \"./format\";\n\nexport const STANDARD_QUESTIONS = {\n  Q1: \"Is this a net-metered (solar) connection or a standard connection? How did you tell?\",\n  Q2: \"Which month in the last 12 months had the highest units consumed?\",\n  Q3: \"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?\",\n  Q4: \"If I don't pay on time, what late payment surcharges will be added?\",\n  Q5: \"Am I consuming more units than in the same month last year?\",\n  Q6: \"What are my average monthly units consumed, and how does this month compare?\",\n  Q7: \"How many more units do I consume in summer (June-August) than in winter (December-February)?\",\n  Q8: \"Looking at the payments for the 12 months shown on the bill, have I been paying every bill?\",\n  Q9: \"Have my units consumed gone up or down over the last 3 months?\",\n  Q10: \"Based on the 12 months trend, how many units should I expect to consume next month?\",\n  Q11: \"If I wanted to spread my electricity cost evenly across the year, how much should I set aside each month?\",\n  Q12: \"If I consume the same units as last month, what would my bill be roughly?\",\n} as const;\n\nexport type QuestionId = keyof typeof STANDARD_QUESTIONS;\nexport const QUESTION_IDS = Object.keys(STANDARD_QUESTIONS) as QuestionId[];\n\nexport interface Facts {\n  question_id: QuestionId;\n  question: string;\n  /** False when the bill lacks what the question needs; the draft says so. */\n  available: boolean;\n  /** True when the answer is an estimate (must be labelled and explained). */\n  estimate: boolean;\n  /** The reading of the question used, when it is ambiguous. */\n  interpretation: string | null;\n  values: Record<string, unknown>;\n  caveats: string[];\n  /** Deterministic plain-English answer; the fallback if the phrased answer fails the guards. */\n  draft: string;\n}\n\ntype HistoryMonth = Bill[\"history\"][number];\ntype Dated = HistoryMonth & { month: string };\n\n// ---------------------------------------------------------------------------\n// Shared helpers\n// ---------------------------------------------------------------------------\n\nconst NET_UNITS =\n  \"This is a net-metered (solar) connection, so these are the net units billed (electricity drawn from the grid minus solar exported), not total household consumption.\";\nconst NET_ESTIMATE =\n  \"Because this is a net-metered (solar) connection, the billed units depend on how much solar power is exported, so this estimate is less reliable.\";\n\nconst dated = (bill: Bill): Dated[] => bill.history.filter((h): h is Dated => h.month != null);\n\n/** The 12 history months before the bill month (KE prints the bill month as a 13th column). */\nexport function previousTwelve(bill: Bill): Dated[] {\n  const months = dated(bill);\n  const before = bill.bill_month ? months.filter((h) => h.month < bill.bill_month!) : months;\n  return before.slice(-12);\n}\n\nfunction withUnits(rows: Dated[]) {\n  return rows.filter((h): h is Dated & { units: number } => h.units != null);\n}\n\n/** Units for the bill month: the printed units consumed, else the history column for that month. */\nfunction currentUnits(bill: Bill): number | null {\n  if (bill.units_consumed != null) return bill.units_consumed;\n  if (!bill.bill_month) return null;\n  return dated(bill).find((h) => h.month === bill.bill_month)?.units ?? null;\n}\n\nfunction unitsIn(bill: B
… [28915 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "npx vitest run lib/level2 2>&1 | tail -60"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/calculators.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
RUN  v5.1.2 ~/code/app-challenge-01/source


 Test Files  1 passed (1)
      Tests  41 passed (41)
   Start at  14:50:39
   Duration  199ms (tests 46%, transform 43%, import 9%, worker 2%)
```

</details>

### 🤖 Claude

All 41 pass. Let me read the drafts for the fixtures to check the wording.

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat > /private/tmp/claude-502/s/[number]/scratchpad/drafts.test.ts <<'EOF'\nimport { it } from \"vitest\";\nimport { computeFacts, QUESTION_IDS } from \"~/code/app-challenge-01/source/lib/level2/calculators\";\nimport { iescoBill, kesc0008, netMeteredBill } from \"~/code/app-challenge-01/source/lib/level2/fixtures\";\nit(\"print\", () => {\n  for (const [n, b] of [[\"KE\", kesc0008()], [\"IESCO\", iescoBill()], [\"NM\", netMeteredBill()]] as const) {\n    console.log(`\\n=== ${n}`);\n    for (const id of QUESTION_IDS) console.log(`${id}: ${computeFacts(b, id).draft}`);\n  }\n});\nEOF\nnpx vitest run --root / /private/tmp/claude-502/s/[number]/scratchpad/drafts.test.ts 2>&1 | grep -v \"^$\" | grep -E \"^(===|Q[0-9]+:)\""
}
```

</details>

<details><summary>Result</summary>

```
Command did not complete within its 120s timeout and was moved to the background (ID: bmgempvtj). Output is being written to: /private/tmp/claude-502/-Users-alikazmi-code-app-challenge-01/237395ad-6a0b-4e29-898d-f0d53d6ce263/tasks/bmgempvtj.output. You will be notified when it completes. It is running now: do not start a second copy while it runs. If it is no longer needed, stop it with TaskStop. No output had been read from it when it was moved. A program that buffers its output, or a pipe into one such as tail, can keep the output file empty until the command finishes. To check interim output, use Read on that file path.
```

</details>

<details><summary>🔧 ToolSearch: select:TaskStop</summary>

```
{
  "query": "select:TaskStop"
}
```

</details>

<details><summary>Result</summary>

```
[tool_reference]
```

</details>

<details><summary>🔧 TaskStop</summary>

```
{
  "task_id": "bmgempvtj"
}
```

</details>

<details><summary>Result</summary>

```
{"message":"Successfully stopped task: bmgempvtj (cat > /private/tmp/claude-502/s/[number]/scratchpad/drafts.test.ts <<'EOF'\nimport { it } from \"vitest\";\nimport { computeFacts, QUESTION_IDS } from \"~/code/app-challenge-01/source/lib/level2/calculators\";\nimport { iescoBill, kesc0008, netMeteredBill } from \"~/code/app-challenge-01/source/lib/level2/fixtures\";\nit(\"print\", () => {\n  for (const [n, b] of [[\"KE\", kesc0008()], [\"IESCO\", iescoBill()], [\"NM\", netMeteredBill()]] as const) {\n    console.log(`\\n=== ${n}`);\n    for (const id of QUESTION_IDS) console.log(`${id}: ${computeFacts(b, id).draft}`);\n  }\n});\nEOF\nnpx vitest run --root / /private/tmp/claude-502/s/[number]/scratchpad/drafts.test.ts 2>&1 | grep -v \"^$\" | grep -E \"^(===|Q[0-9]+:)\")","task_id":"bmgempvtj","task_type":"local_bash","command":"cat > /private/tmp/claude-502/s/[number]/scratchpad/drafts.test.ts <<'EOF'\nimport { it } from \"vitest\";\nimport { computeFacts, QUESTION_IDS } from \"~/code/app-challenge-01/source/lib/level2/calculators\";\nimport { iescoBill, kesc0008, netMeteredBill } from \"~/code/app-challenge-01/source/lib/level2/fixtures\";\nit(\"print\", () => {\n  for (const [n, b] of [[\"KE\", kesc0008()], [\"IESCO\", iescoBill()], [\"NM\", netMeteredBill()]] as const) {\n    console.log(`\\n=== ${n}`);\n    for (const id of QUESTION_IDS) console.log(`${id}: ${computeFacts(b, id).draft}`);\n  }\n});\nEOF\nnpx vitest run --root / /private/tmp/claude-502/s/[number]/scratchpad/drafts.test.ts 2>&1 | grep -v \"^$\" | grep -E \"^(===|Q[0-9]+:)\""}
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat > /private/tmp/claude-502/s/[number]/scratchpad/drafts.ts <<'EOF'\nimport { computeFacts, QUESTION_IDS } from \"~/code/app-challenge-01/source/lib/level2/calculators\";\nimport { iescoBill, kesc0008, netMeteredBill } from \"~/code/app-challenge-01/source/lib/level2/fixtures\";\nfor (const [n, b] of [[\"KE\", kesc0008()], [\"IESCO\", iescoBill()], [\"NM\", netMeteredBill()]] as const) {\n  console.log(`\\n=== ${n}`);\n  for (const id of QUESTION_IDS) console.log(`${id}: ${computeFacts(b, id).draft}`);\n}\nEOF\nnpx tsx /private/tmp/claude-502/s/[number]/scratchpad/drafts.ts"
}
```

</details>

<details><summary>Result</summary>

```
=== KE
Q1: This is a standard connection, not a net-metered (solar) one. The bill shows no sign of net metering: no "net metering" text, no export (solar) meter register, no net-metering credit line and no negative units in the consumption history. It has a single meter reading for electricity drawn from the grid.
Q2: In the 12 months before this bill (April 2025 to March 2026), the highest usage was in July 2025, at 239 units. This bill's month (April 2026, 151 units) is not higher, so the answer is the same if you include it.
Q3: You are being charged PKR 125.27 as a fuel charge adjustment (FCA) for February 2026. The adjustment relates to fuel costs for February 2026 and is charged on this April 2026 bill.
Q4: If you pay after the due date (21 April 2026), a late payment surcharge is added to the PKR 3,430 payable within the due date. For the amount printed as "Amount Payable from 22-Apr - 24-Apr with 5% LPS", the surcharge is PKR 143.03 and you would pay PKR 3,574. For the amount printed as "Amount Payable after 24-Apr-26 with 10% LPS", the surcharge is PKR 286.06 and you would pay PKR 3,716. The longer you wait, the higher the surcharge.
Q5: Yes. This bill (April 2026) shows 151 units, compared with 141 units in April 2025: 10 more units (7.1% higher).
Q6: Your average monthly usage over the 12 months before this bill (April 2025 to March 2026) is 156.4 units. This bill's 151 units are 5.4 units (3.5%) below that average. Including this month, the 13-month average is 156 units.
Q7: In the 12 months before this bill, summer (June to August: June 2025 (197), July 2025 (239) and August 2025 (203)) used 639 units in total, an average of 213 a month. Winter (December to February: December 2025 (124), January 2026 (96) and February 2026 (88)) used 308 units, an average of 102.7 a month. So you used 331 more units in summer than in winter, about 110.3 more per month.
Q8: Yes, as far as the bill shows. The bill shows bill and payment amounts for only 3 months (January 2026 to March 2026); the other 9 aren't shown. All were paid in full.
Q9: Up. Usage was 88 units in February 2026, 115 in March 2026 and 151 in April 2026 (this bill): an increase of 63 units (71.6%) from the first to the last month.
Q10: Estimate: about 156 units in May 2026. This is the average of the 12 months shown before this bill (April 2025 to March 2026), 156.4 units, rounded. As a seasonal check, you used 138 units in May 2025, the same month last year; usage changes with the season, so
… [8598 more characters truncated]
```

</details>

### 🤖 Claude

Drafts read correctly on all three fixture types. Now the guards (test-first), then the phrasing step.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/guards.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/guards.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { computeFacts } from \"./calculators\";\nimport { iescoBill, kesc0008 } from \"./fixtures\";\nimport { allowedNumbers, checkAnswer, numbersIn } from \"./guards\";\n\ndescribe(\"numbersIn\", () => {\n  it(\"reads amounts, decimals, percentages and grouped numbers\", () => {\n    expect(numbersIn(\"PKR 3,430.24 is 16.6% of 1,204 units; -5.4 below\")).toEqual([3430.24, 16.6, 1204, 5.4]);\n  });\n\n  it(\"treats 2.0 and 2 as the same number\", () => {\n    expect(numbersIn(\"2.0 and 2.50\")).toEqual([2, 2.5]);\n  });\n});\n\ndescribe(\"allowedNumbers\", () => {\n  it(\"includes every number in the facts, the draft and the question\", () => {\n    const f = computeFacts(kesc0008(), \"Q6\");\n    const allowed = allowedNumbers(f);\n    for (const n of [156.4, 151, 5.4, 3.5, 156, 2025, 2026, 12, 13]) expect(allowed.has(n)).toBe(true);\n  });\n});\n\ndescribe(\"checkAnswer\", () => {\n  const f = computeFacts(kesc0008(), \"Q6\");\n\n  it(\"passes an answer that only uses facts\", () => {\n    expect(checkAnswer(\"Your 12-month average is 156.4 units; this month's 151 units are 5.4 (3.5%) below it.\", f)).toEqual([]);\n  });\n\n  it(\"flags invented numbers\", () => {\n    expect(checkAnswer(\"Your average is 157 units.\", f)).toEqual([expect.stringMatching(/157/)]);\n  });\n\n  it(\"flags empty answers\", () => {\n    expect(checkAnswer(\"  \", f)).toEqual([expect.stringMatching(/empty/)]);\n  });\n\n  it(\"flags personal identifiers\", () => {\n    const g = computeFacts(iescoBill(), \"Q1\");\n    expect(checkAnswer(\"Your reference number is shown at the top.\", g).length).toBeGreaterThan(0);\n    expect(checkAnswer(\"CNIC [cnic] is on file.\", g).length).toBeGreaterThan(0);\n    expect(checkAnswer(\"Account [number] is standard.\", g).length).toBeGreaterThan(0);\n  });\n\n  it(\"flags non-English (Urdu) script\", () => {\n    expect(checkAnswer(\"یہ ایک عام کنکشن ہے\", computeFacts(iescoBill(), \"Q1\")).length).toBeGreaterThan(0);\n  });\n\n  it(\"every draft passes its own guards\", () => {\n    const ids = [\"Q1\", \"Q2\", \"Q3\", \"Q4\", \"Q5\", \"Q6\", \"Q7\", \"Q8\", \"Q9\", \"Q10\", \"Q11\", \"Q12\"] as const;\n    for (const bill of [kesc0008(), iescoBill()]) {\n      for (const id of ids) {\n        const facts = computeFacts(bill, id);\n        expect(checkAnswer(facts.draft, facts), `${id}`).toEqual([]);\n      }\n    }\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/guards.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/guards.ts",
  "content": "/**\n * Guards on phrased answers (records 006, 009): every number must come from the\n * facts, the draft or the question; no personal identifiers; English; not empty.\n */\nimport type { Facts } from \"./calculators\";\n\n/** Numbers written in a text, commas removed, sign dropped (\"-5.4\" and \"5.4 below\" are the same figure). */\nexport function numbersIn(text: string): number[] {\n  return [...text.matchAll(/\\d[\\d,]*(?:\\.\\d+)?/g)]\n    .map((m) => Number(m[0].replace(/,/g, \"\").replace(/\\.$/, \"\")))\n    .filter((n) => Number.isFinite(n));\n}\n\nfunction collect(value: unknown, out: Set<number>) {\n  if (typeof value === \"number\") out.add(Math.abs(value));\n  else if (typeof value === \"string\") for (const n of numbersIn(value)) out.add(n);\n  else if (Array.isArray(value)) for (const v of value) collect(v, out);\n  else if (value && typeof value === \"object\") for (const v of Object.values(value)) collect(v, out);\n}\n\nexport function allowedNumbers(facts: Facts): Set<number> {\n  const out = new Set<number>();\n  collect([facts.values, facts.draft, facts.question, facts.interpretation, facts.caveats], out);\n  // Counting words written as digits (\"3 months\", \"12 months\") are always fine.\n  for (let i = 0; i <= 13; i++) out.add(i);\n  return out;\n}\n\nconst IDENTIFIER_PATTERNS: [RegExp, string][] = [\n  [/\\b\\d{5}-\\d{7}-\\d\\b/, \"a CNIC number\"],\n  [/\\d{9,}/, \"a long digit run (reference, account or meter number)\"],\n  [/\\b(reference|consumer|account|meter|customer)\\s*(no\\.?|number|id)\\b/i, \"a mention of an identifier number\"],\n  [/\\b(CNIC|NTN)\\b/, \"a mention of CNIC/NTN\"],\n];\n\n/** Problems with a phrased answer, or [] if it can be used. */\nexport function checkAnswer(answer: string, facts: Facts): string[] {\n  if (!answer.trim()) return [\"The answer is empty.\"];\n  const problems: string[] = [];\n  const allowed = allowedNumbers(facts);\n  const unknown = [...new Set(numbersIn(answer).filter((n) => !allowed.has(n)))];\n  if (unknown.length) problems.push(`Numbers not in the facts: ${unknown.join(\", \")}. Use only numbers exactly as written in the facts and draft.`);\n  for (const [re, what] of IDENTIFIER_PATTERNS) if (re.test(answer.replace(/,/g, \"\"))) problems.push(`The answer contains ${what}; personal identifiers are not allowed.`);\n  if (/[؀-ۿ]/.test(answer)) problems.push(\"The answer contains Urdu/Arabic script; answer in English only.\");\n  return problems;\n}\n"
}
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "npx vitest run lib/level2 2>&1 | tail -30"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/guards.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/guards.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
RUN  v5.1.2 ~/code/app-challenge-01/source


 Test Files  2 passed (2)
      Tests  50 passed (50)
   Start at  14:53:13
   Duration  183ms (transform 49%, tests 23%, import 23%, worker 5%)
```

</details>

### 🤖 Claude

Guards pass, including every draft passing its own guard. Now the phrasing prompt and the answer step with retry and fallback.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/prompts/answer.md</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/prompts/answer.md",
  "content": "<!-- version: 1 -->\nYou write answers to a customer's question about their Pakistani electricity bill (K-Electric, LESCO or IESCO).\n\nYou receive the question and a JSON object of **facts** computed by code from the bill, including a **draft** answer. Rewrite the draft into a clear, friendly, plain-English answer for a non-expert.\n\n## Rules\n\n1. **Numbers.** Use only numbers that appear in the facts or draft, written exactly as they appear there (you may add thousands separators). Never calculate, round, convert or invent a number. Do not add percentages, totals or differences that the facts don't contain.\n2. **Lead with the answer.** The first sentence answers the question directly (yes/no, the month, the amount, the estimate).\n3. **Keep every point of the draft**: the main figures, the months, the interpretation used, and every caveat (estimate, net metering, values the bill doesn't show). You may reorder and reword, and drop repeated wording.\n4. **Estimates.** If `estimate` is true, say clearly that the figure is an estimate and how it was worked out (from the draft).\n5. **Interpretation.** If `interpretation` is set, state briefly how the question was read.\n6. **Missing data.** If `available` is false, say plainly what the bill doesn't show. Don't guess or suggest values.\n7. **Only the bill.** No outside tariff rates, no advice beyond what the facts support, no speculation about causes.\n8. **Printed labels.** When the draft quotes a label printed on the bill (for example `\"Amount Payable after 24-Apr-26 with 10% LPS\"`), you may restate it in plain words (for example \"after 24 April\"), keeping its dates and percentages.\n9. **No personal identifiers**: never mention names, addresses, CNIC, account, reference, consumer or meter numbers.\n10. **English only**, 2–5 sentences, no headings, no bullet points, no markdown. Write amounts as \"PKR 1,234.56\".\n\nIf you are told the previous answer had problems, fix exactly those problems.\n"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/answer.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/answer.ts",
  "content": "/**\n * Level 2 answer for one bill and question (records 001, 009):\n * facts from code → phrased by the answer model → guards → one retry → draft fallback.\n */\nimport { z } from \"zod\";\nimport { getModel } from \"../config\";\nimport { callStructured } from \"../openai\";\nimport { loadPrompt } from \"../prompts\";\nimport type { Bill } from \"../schema\";\nimport { computeFacts, type Facts, type QuestionId } from \"./calculators\";\nimport { checkAnswer } from \"./guards\";\n\nexport type Phrase = (facts: Facts, feedback: string[] | null) => Promise<string>;\n\nexport interface Answer {\n  question_id: QuestionId;\n  answer: string;\n  source: \"model\" | \"model_retry\" | \"draft\";\n  /** Guard problems with each rejected model answer, and any model error. */\n  problems: string[];\n  facts: Facts;\n}\n\nconst PhrasedAnswer = z.object({ answer: z.string() });\n\n/** The production phraser: `prompts/answer.md` with the answer model. */\nexport function makePhraser(opts: { model?: string; root?: string } = {}): Phrase {\n  const prompt = loadPrompt(\"answer\", opts.root);\n  const model = opts.model ?? getModel(\"answer\");\n  return async (facts, feedback) => {\n    const { question_id: _id, ...shown } = facts;\n    const text = [\n      `Question: ${facts.question}`,\n      `Facts:\\n${JSON.stringify(shown, null, 2)}`,\n      feedback ? `Your previous answer had these problems; fix them:\\n- ${feedback.join(\"\\n- \")}` : \"\",\n    ].filter(Boolean).join(\"\\n\\n\");\n    const out = await callStructured({\n      model,\n      schema: PhrasedAnswer,\n      schemaName: \"answer\",\n      instructions: prompt.text,\n      input: [{ role: \"user\", content: [{ type: \"input_text\", text }] }],\n      reasoningEffort: \"low\",\n    });\n    return out.answer.trim();\n  };\n}\n\nconst message = (err: unknown) => (err instanceof Error ? err.message : String(err));\n\n/** Phrase the facts, check the result, retry once with the problems listed, else use the draft. */\nexport async function phraseFacts(facts: Facts, phrase: Phrase): Promise<Answer> {\n  const problems: string[] = [];\n  let feedback: string[] | null = null;\n  for (const source of [\"model\", \"model_retry\"] as const) {\n    try {\n      const text = await phrase(facts, feedback);\n      const found = checkAnswer(text, facts);\n      if (!found.length) return { question_id: facts.question_id, answer: text, source, problems, facts };\n      problems.push(...found.map((p) => `${source}: ${p}`));\n      feedback = found;\n    } catch (err) {\n      problems.push(`${source}: ${message(err)}`);\n      break; // A model error (missing key, outage) won't fix itself on an immediate retry: use the draft.\n    }\n  }\n  return { question_id: facts.question_id, answer: facts.draft, source: \"draft\", problems, facts };\n}\n\nexport async function answerQuestion(bill: Bill, id: QuestionId, phrase: Phrase): Promise<Answer> {\n  return phraseFacts(computeFacts(bill, id), phrase);\n}\n"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level2/answer.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level2/answer.test.ts",
  "content": "import { describe, expect, it, vi } from \"vitest\";\nimport { answerQuestion, type Phrase } from \"./answer\";\nimport { kesc0008 } from \"./fixtures\";\n\ndescribe(\"answerQuestion (recorded phraser, no live API)\", () => {\n  it(\"uses a model answer that passes the guards\", async () => {\n    const phrase: Phrase = vi.fn(async () => \"Yes. You used 151 units this April 2026, 10 more than the 141 in April 2025 (7.1% higher).\");\n    const a = await answerQuestion(kesc0008(), \"Q5\", phrase);\n    expect(a.source).toBe(\"model\");\n    expect(a.answer).toMatch(/151/);\n    expect(phrase).toHaveBeenCalledTimes(1);\n  });\n\n  it(\"retries once with the problems, then accepts a fixed answer\", async () => {\n    const phrase = vi.fn<Phrase>()\n      .mockResolvedValueOnce(\"Yes, about 8% more.\")\n      .mockResolvedValueOnce(\"Yes: 151 units vs 141 in April 2025, 7.1% higher.\");\n    const a = await answerQuestion(kesc0008(), \"Q5\", phrase);\n    expect(a.source).toBe(\"model_retry\");\n    expect(phrase.mock.calls[1][1]).toEqual([expect.stringMatching(/8/)]);\n    expect(a.problems).toHaveLength(1);\n  });\n\n  it(\"falls back to the draft after two failures\", async () => {\n    const phrase: Phrase = vi.fn(async () => \"Roughly 9% more.\");\n    const a = await answerQuestion(kesc0008(), \"Q5\", phrase);\n    expect(a.source).toBe(\"draft\");\n    expect(a.answer).toBe(a.facts.draft);\n    expect(phrase).toHaveBeenCalledTimes(2);\n  });\n\n  it(\"falls back to the draft on a model error without retrying\", async () => {\n    const phrase: Phrase = vi.fn(async () => {\n      throw new Error(\"OPENAI_API_KEY is not set.\");\n    });\n    const a = await answerQuestion(kesc0008(), \"Q2\", phrase);\n    expect(a.source).toBe(\"draft\");\n    expect(a.answer).toMatch(/July 2025/);\n    expect(phrase).toHaveBeenCalledTimes(1);\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "npx vitest run lib/level2 2>&1 | tail -15"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/prompts/answer.md (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/answer.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level2/answer.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
25|     const phrase: Phrase = vi.fn(async () => "Roughly 9% more.");
     26|     const a = await answerQuestion(kesc0008(), "Q5", phrase);
     27|     expect(a.source).toBe("draft");
       |                      ^
     28|     expect(a.answer).toBe(a.facts.draft);
     29|     expect(phrase).toHaveBeenCalledTimes(2);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 2 passed (3)
      Tests  2 failed | 52 passed (54)
   Start at  14:53:38
   Duration  325ms (import 59%, transform 22%, tests 17%, worker 2%)
```

</details>

### 🤖 Claude

Small counts (0–13) are whitelisted, so an invented "8%" slipped through. I'll make percentages and amounts strict: the count exemption only applies to bare integers.

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/level2/guards.ts'\ns=open(p).read()\ns=s.replace('''export function allowedNumbers(facts: Facts): Set<number> {\n  const out = new Set<number>();\n  collect([facts.values, facts.draft, facts.question, facts.interpretation, facts.caveats], out);\n  // Counting words written as digits (\"3 months\", \"12 months\") are always fine.\n  for (let i = 0; i <= 13; i++) out.add(i);\n  return out;\n}''','''export function allowedNumbers(facts: Facts): Set<number> {\n  const out = new Set<number>();\n  collect([facts.values, facts.draft, facts.question, facts.interpretation, facts.caveats], out);\n  return out;\n}\n\n/** Bare small integers used as counts (\"3 months\", \"12 months\"); not amounts (\"PKR 8\") or percentages (\"8%\"). */\nfunction isCount(text: string, match: RegExpMatchArray): boolean {\n  const n = Number(match[0]);\n  if (!Number.isInteger(n) || n > 13 || match[0].includes(\".\")) return false;\n  const after = text.slice(match.index! + match[0].length);\n  const before = text.slice(0, match.index);\n  return !/^\\\\s*%/.test(after) && !/PKR\\\\s*$/i.test(before) && !/Rs\\\\.?\\\\s*$/i.test(before);\n}''')\ns=s.replace('''  const unknown = [...new Set(numbersIn(answer).filter((n) => !allowed.has(n)))];''','''  const unknown = [\n    ...new Set(\n      [...answer.matchAll(/\\\\d[\\\\d,]*(?:\\\\.\\\\d+)?/g)]\n        .filter((m) => !isCount(answer, m))\n        .map((m) => Number(m[0].replace(/,/g, \"\")))\n        .filter((n) => !allowed.has(n)),\n    ),\n  ];''')\nopen(p,'w').write(s)\nEOF\ngrep -n \"reasoningEffort\" lib/openai.ts lib/extract.ts | head; npx vitest run lib/level2 2>&1 | tail -15"
}
```

</details>

<details><summary>Result</summary>

```
lib/openai.ts:93:  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
lib/openai.ts:122:        ...(opts.reasoningEffort ? { reasoning: { effort: opts.reasoningEffort } } : {}),
lib/extract.ts:19:  reasoningEffort?: StructuredCallOptions<typeof RawExtraction>["reasoningEffort"];
lib/extract.ts:35:    reasoningEffort: string | null;
lib/extract.ts:66:    reasoningEffort: opts.reasoningEffort,
lib/extract.ts:88:      reasoningEffort: opts.reasoningEffort ?? null,

 RUN  v5.1.2 ~/code/app-challenge-01/source


 Test Files  3 passed (3)
      Tests  54 passed (54)
   Start at  14:53:49
   Duration  263ms (import 63%, tests 19%, transform 15%, worker 3%)
```

</details>

### 🤖 Claude

Now wiring Level 2 into `generate`. Helper first (with a test), then the script.

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat lib/generate.test.ts | head -30"
}
```

</details>

<details><summary>Result</summary>

```
import { describe, expect, it } from "vitest";
import { buildLevel1Csv, cacheIsFresh, matchBillImages } from "./generate";
import type { Level1 } from "./schema";

const level1 = (over: Partial<Level1> = {}): Level1 => ({
  provider: "KE",
  tariff: "A-1a",
  sanctioned_load_kw: 1,
  bill_month: "2025-10",
  reading_date: "2025-10-20",
  issue_date: "2025-10-22",
  due_date: "2025-11-05",
  previous_reading: 100,
  current_reading: 200,
  units_consumed: 100,
  charges: [{ type: "energy", amount: 1000 }],
  total_charges: 1000,
  taxes: [],
  total_taxes: 170,
  current_bill: 1170,
  arrears: null,
  payable_within_due_date: 1170,
  payable_after_due_date: 1287,
  ...over,
});

describe("matchBillImages", () => {
  it("matches each bill_id to the image with that base name", () => {
    const r = matchBillImages(["KESC_0002", "IESCO_0002"], ["IESCO_0002.jpg", "KESC_0002.png", ".DS_Store", "notes.txt"]);
    expect(r).toEqual({ found: { KESC_0002: "KESC_0002.png", IESCO_0002: "IESCO_0002.jpg" }, missing: [], ambiguous: [] });
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat >> lib/generate.test.ts <<'EOF'\n\ndescribe(\"Level 2 helpers\", () => {\n  const template = [\n    \"bill_id,question_id,question,answer\",\n    \"A,Q1,Is this a net-metered (solar) connection or a standard connection? How did you tell?,\",\n    'A,Q3,\"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?\",',\n  ].join(\"\\n\") + \"\\n\";\n\n  it(\"questionIdFor maps template rows to the standard calculators, checking the text\", () => {\n    expect(questionIdFor({ question_id: \"Q3\", question: \"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?\" })).toBe(\"Q3\");\n    expect(() => questionIdFor({ question_id: \"Q3\", question: \"Something else?\" })).toThrow(/doesn't match/);\n    expect(() => questionIdFor({ question_id: \"Q99\", question: \"?\" })).toThrow(/Unknown/);\n  });\n\n  it(\"buildLevel2Csv fills every answer and validates\", () => {\n    const csv = buildLevel2Csv(template, (row) => `Answer for ${row.bill_id}/${row.question_id}, with \"quotes\".`);\n    expect(csv).toContain('\"Answer for A/Q1, with \"\"quotes\"\".');\n    expect(() => buildLevel2Csv(template, () => \"\")).toThrow(/empty/);\n  });\n});\nEOF\nsed -i '' 's/import { buildLevel1Csv, cacheIsFresh, matchBillImages } from \".\\/generate\";/import { buildLevel1Csv, buildLevel2Csv, cacheIsFresh, matchBillImages, questionIdFor } from \".\\/generate\";/' lib/generate.test.ts\npython3 - <<'EOF'\np='lib/generate.ts'\ns=open(p).read()\ns=s.replace('import { fillLevel1, validateLevel1Csv } from \"./csv\";','import { fillLevel1, fillLevel2, validateLevel1Csv, validateLevel2Csv, type CsvRow } from \"./csv\";\\nimport { STANDARD_QUESTIONS, type QuestionId } from \"./level2/calculators\";')\ns+='''\nconst squash = (s: string) => s.replace(/\\\\s+/g, \" \").trim().toLowerCase();\n\n/** The calculator for a level2.csv row; throws if the id is unknown or its question text differs from the standard one. */\nexport function questionIdFor(row: Pick<CsvRow, \"question_id\" | \"question\">): QuestionId {\n  const id = row.question_id as QuestionId;\n  const expected = STANDARD_QUESTIONS[id];\n  if (!expected) throw new Error(`Unknown question_id \"${row.question_id}\": no calculator for it.`);\n  if (squash(expected) !== squash(row.question)) {\n    throw new Error(`Question ${id} in the template doesn't match the standard question:\\\\n  template: ${row.question}\\\\n  expected: ${expected}`);\n  }\n  return id;\n}\n\n/** level2.csv from the template and an answer per row; throws if the result isn't valid. */\nexport function buildLevel2Csv(template: string, answerFor: (row: CsvRow) => string | undefined): string {\n  const csv = fillLevel2(template, answerFor);\n  const problems = validateLevel2Csv(csv, template);\n  if (problems.length) throw new Error(`level2.csv is not valid:\\\\n  ${problems.join(\"\\\\n  \")}`);\n  return csv;\n}\n'''\nopen(p,'w').write(s)\nEOF\nnpx vitest run lib/generate.test.ts 2>&1 | tail -6"
}
```

</details>

<details><summary>Result</summary>

```
Test Files  1 passed (1)
      Tests  15 passed (15)
   Start at  14:54:05
   Duration  174ms (import 54%, transform 33%, tests 11%, worker 3%)
```

</details>

### 🤖 Claude

Now the script changes.

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/generate.ts'\ns=open(p).read()\ns=s.replace(''' *   npm run generate -- --bills <dir> --templates <dir> --out <dir>\n *''',''' *   npm run generate -- --bills <dir> --templates <dir> --out <dir>\n *   npm run generate -- --draft-only                # Level 2 without the phrasing model\n *''')\ns=s.replace(''' * .cache/generate/review.json. If any bill fails, no CSV is written.\n */''',''' * .cache/generate/review.json. If any bill fails, no CSV is written.\n *\n * Level 2 (record 009): each template question is mapped to its calculator, the facts\n * are phrased by the answer model and guarded, falling back to the draft answer.\n * Answers are cached in .cache/generate/answers/<bill_id>.json, keyed by facts,\n * prompt version and model; a summary goes to .cache/generate/level2-review.json.\n */''')\ns=s.replace('''import { buildLevel1Csv, cacheIsFresh, matchBillImages, type CacheKey } from \"../lib/generate\";''','''import { buildLevel1Csv, buildLevel2Csv, cacheIsFresh, matchBillImages, questionIdFor, type CacheKey } from \"../lib/generate\";\nimport { makePhraser, phraseFacts, type Answer, type Phrase } from \"../lib/level2/answer\";\nimport { computeFacts } from \"../lib/level2/calculators\";''')\ns=s.replace('''    concurrency: { type: \"string\", default: \"3\" },''','''    concurrency: { type: \"string\", default: \"3\" },\n    \"draft-only\": { type: \"boolean\", default: false },''')\ns=s.replace('''  const match = matchBillImages(''','''  // Check the Level 2 template before spending any API calls.\n  const template2Path = path.join(args.templates, \"level2.csv\");\n  const template2 = readFileSync(template2Path, \"utf8\");\n  const rows2 = parseCsv(template2).rows;\n  for (const row of rows2) {\n    questionIdFor(row);\n    if (!billIds.includes(row.bill_id)) throw new Error(`level2.csv row for ${row.bill_id}/${row.question_id}: bill not in level1.csv`);\n  }\n\n  const match = matchBillImages(''')\ns=s.replace('''  console.log(`\\\\nWrote ${path.relative(REPO_ROOT, outPath)}: ${done.length} rows, valid. Review saved to ${path.relative(REPO_ROOT, path.join(CACHE_DIR, \"review.json\"))}`);\n}''','''  console.log(`\\\\nWrote ${path.relative(REPO_ROOT, outPath)}: ${done.length} rows, valid. Review saved to ${path.relative(REPO_ROOT, path.join(CACHE_DIR, \"review.json\"))}`);\n\n  await level2(rows2, template2, Object.fromEntries(done.map((r) => [r.id, r.result])));\n}\n\nconst ANSWER_DIR = path.join(CACHE_DIR, \"answers\");\n\ninterface AnswerCacheEntry {\n  key: string;\n  answer: Omit<Answer, \"facts\">;\n}\n\nasync function level2(rows: ReturnType<typeof parseCsv>[\"rows\"], template: string, results: Record<string, VerifiedExtraction>) {\n  const draftOnly = args[\"draft-only\"];\n  const prompt = loadPrompt(\"answer\", APP_ROOT).version;\n  const model = draftOnly ? \"draft-only\" : getModel(\"answer\");\n  const phrase: Phrase = draftOnly ? async (f) => f.draft : makePhraser({ root: APP_ROOT });\n  mkdirSync(ANSWER_DIR, { recursive: true });\n  console.log(`\\\\nLevel 2: ${rows.length} questions; ${draftOnly ? \"draft answers only\" : `phrasing with ${model}, prompt answer v${prompt}`}`);\n\n  const caches: Record<string, Record<string, AnswerCacheEntry>> = {};\n  for (const id of Object.keys(results)) {\n    const p = path.join(ANSWER_DIR, `${id}.json`);\n    caches[id] = existsSync(p) ? JSON.parse(readFileSync(p, \"utf8\")) : {};\n  }\n\n  let cached = 0;\n  const answers = await pool(rows, 6, async (row) => {\n    const facts = computeFacts(results[row.bill_id].bill, questionIdFor(row));\n    const key = createHash(\"sha256\").update(JSON.stringify({ facts, prompt, model })).digest(\"hex\");\n    const hit = caches[row.bill_id][row.question_id];\n    if (hit && hit.key === key && !args.fresh) {\n      cached++;\n      return { row, answer: { ...hit.answer, facts } as Answer };\n    }\n    const answer = await phraseFacts(facts, phrase);\n    const { facts: _f, ...st
… [2068 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
> utility-bill-decoder@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
scripts/generate.ts(104,19): error TS2345: Argument of type 'CsvRow' is not assignable to parameter of type 'Pick<CsvRow, "question_id" | "question">'.
  Type 'CsvRow' is missing the following properties from type 'Pick<CsvRow, "question_id" | "question">': question_id, question
scripts/generate.ts(209,73): error TS2345: Argument of type 'CsvRow' is not assignable to parameter of type 'Pick<CsvRow, "question_id" | "question">'.
  Type 'CsvRow' is missing the following properties from type 'Pick<CsvRow, "question_id" | "question">': question_id, question
> utility-bill-decoder@0.1.0 lint
> eslint


~/code/app-challenge-01/source/lib/level2/answer.ts
  31:26  warning  '_id' is assigned a value but never used  @typescript-eslint/no-unused-vars

~/code/app-challenge-01/source/lib/level2/calculators.test.ts
  5:133  error  Unexpected any. Specify a different type  @typescript-eslint/no-explicit-any

~/code/app-challenge-01/source/scripts/generate.ts
  217:20  warning  '_f' is assigned a value but never used  @typescript-eslint/no-unused-vars

✖ 3 problems (1 error, 2 warnings)
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "sed -i '' 's/export function questionIdFor(row: Pick<CsvRow, \"question_id\" | \"question\">)/export function questionIdFor(row: { question_id?: string; question?: string })/; s/const id = row.question_id as QuestionId;/const id = (row.question_id ?? \"\") as QuestionId;/; s/if (squash(expected) !== squash(row.question))/if (squash(expected) !== squash(row.question ?? \"\"))/' lib/generate.ts\nsed -i '' 's/  const { question_id: _id, ...shown } = facts;/  const shown: Partial<Facts> = { ...facts };\\n    delete shown.question_id;/' lib/level2/answer.ts\nsed -i '' 's/    const { facts: _f, ...stored } = answer;/    const stored: Partial<Answer> = { ...answer };\\n    delete stored.facts;/' scripts/generate.ts\nsed -i '' 's/answer: stored };/answer: stored as AnswerCacheEntry[\"answer\"] };/' scripts/generate.ts\nsed -i '' '5s/.*/\\/\\/ eslint-disable-next-line @typescript-eslint\\/no-explicit-any -- test access to loosely typed values\\nconst v = (bill: ReturnType<typeof kesc0008>, id: (typeof QUESTION_IDS)[number]) => computeFacts(bill, id).values as Record<string, any>;/' lib/level2/calculators.test.ts\nnpm run typecheck 2>&1 | tail -5 && npm run lint 2>&1 | tail -8 && npm test 2>&1 | tail -5"
}
```

</details>

<details><summary>Result</summary>

```
> utility-bill-decoder@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully

> utility-bill-decoder@0.1.0 lint
> eslint

 Test Files  16 passed (16)
      Tests  254 passed (254)
   Start at  14:54:42
   Duration  1.36s (import 44%, tests 42%, transform 13%, worker 2%)
[This command modified 2 files you've previously read: lib/level2/answer.ts, lib/level2/calculators.test.ts. Call Read before editing.]
```

</details>

### 🤖 Claude

Typecheck, lint and all 254 tests pass. First a draft-only run on the test bills (no API calls for Level 2; extractions come from the cache).

<details><summary>🔧 Bash</summary>

```
{
  "command": "npm run generate -- --draft-only 2>&1 | tail -8 && rm -rf .cache/generate/answers && node -e '\nconst {parse}=require(\"csv-parse/sync\");const r=parse(require(\"fs\").readFileSync(\"../output/level2.csv\",\"utf8\"),{columns:true});\nfor (const x of r) if ([\"IESCO_0002\",\"KESC_0002\",\"LESCO_0008\"].includes(x.bill_id)) console.log(x.bill_id,x.question_id,\":\",x.answer,\"\\n\")'"
}
```

</details>

<details><summary>Result</summary>

```
LESCO_0002: clean
  LESCO_0008: clean [null: arrears]

Wrote output/level1.csv: 10 rows, valid. Review saved to source/.cache/generate/review.json

Level 2: 120 questions; draft answers only
  answers: 120 model, 0 after retry, 0 draft fallback (0 cached)
Wrote output/level2.csv: 120 rows, valid.
IESCO_0002 Q1 : This is a standard connection, not a net-metered (solar) one. The bill shows no sign of net metering: no "net metering" text, no export (solar) meter register, no net-metering credit line and no negative units in the consumption history. It has a single meter reading for electricity drawn from the grid. 

IESCO_0002 Q2 : In the 12 months before this bill (August 2025 to July 2026), the highest usage was in August 2025, at 721 units. This bill's month (August 2026, 676 units) is not higher, so the answer is the same if you include it. 

IESCO_0002 Q3 : You are being charged PKR 370.76 as a fuel price adjustment (FPA) for June 2026. The adjustment relates to fuel costs for June 2026 and is charged on this August 2026 bill. It is shown separately from the current bill and added to the amount payable. 

IESCO_0002 Q4 : If you pay after the due date (24 August 2026), a late payment surcharge is added to the PKR 69,897 payable within the due date. For the amount printed as "Till 27-AUG-26", the surcharge is PKR 1,491 and you would pay PKR 71,388. For the amount printed as "After 27-AUG-26", the surcharge is PKR 2,981 and you would pay PKR 72,878. The longer you wait, the higher the surcharge. 

IESCO_0002 Q5 : No. This bill (August 2026) shows 676 units, compared with 721 units in August 2025: 45 fewer units (6.2% lower). 

IESCO_0002 Q6 : Your average monthly usage over the 12 months before this bill (August 2025 to July 2026) is 344.1 units. This bill's 676 units are 331.9 units (96.5%) above that average. Including this month, the 13-month average is 369.6 units. 

IESCO_0002 Q7 : In the 12 months before this bill, summer (June to August: August 2025 (721), June 2026 (412) and July 2026 (525)) used 1,658 units in total, an average of 552.7 a month. Winter (December to February: December 2025 (143), January 2026 (155) and February 2026 (175)) used 473 units, an average of 157.7 a month. So you used 1,185 more units in summer than in winter, about 395 more per month. 

IESCO_0002 Q8 : No, not every bill was paid in full. The bill shows bill and payment amounts for 12 months (August 2025 to July 2026). 7 were paid in full. No payment is shown for Septemb
… [8389 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat >> lib/level2/calculators.test.ts <<'EOF'\n\ndescribe(\"carried-forward unpaid bills (IESCO history amounts include arrears)\", () => {\n  const carried = () =>\n    iescoBill({\n      arrears: 9000,\n      history: history([\n        [\"2025-08\", 300, 9000, 9000],\n        [\"2025-09\", 300, 10000, 0],\n        [\"2025-10\", 300, 21000, 21000],\n        [\"2025-11\", 200, 6000, 0],\n        [\"2025-12\", 200, 12500, null],\n        [\"2026-01\", 200, 19000, 19000],\n        [\"2026-02\", 200, 6000, 6000],\n        [\"2026-03\", 200, 6000, 6000],\n        [\"2026-04\", 200, 6000, 6000],\n        [\"2026-05\", 300, 9000, 9000],\n        [\"2026-06\", 300, 9000, 9000],\n        [\"2026-07\", 300, 9000, 0],\n      ]),\n    });\n\n  it(\"Q8: unpaid months cleared by a later, larger bill that was paid\", () => {\n    const x = v(carried(), \"Q8\");\n    expect(x.cleared_later).toEqual([\n      { month: \"September 2025\", cleared_in: \"October 2025\" },\n      { month: \"November 2025\", cleared_in: \"January 2026\" },\n      { month: \"December 2025\", cleared_in: \"January 2026\" },\n    ]);\n    expect(x.still_unpaid).toEqual([\"July 2026\"]);\n    const f = computeFacts(carried(), \"Q8\");\n    expect(f.draft).toMatch(/carried forward/);\n    expect(f.draft).toMatch(/arrears of PKR 9,000/);\n  });\n\n  it(\"Q11: average of printed amounts, with a carry-forward caveat\", () => {\n    const f = computeFacts(carried(), \"Q11\");\n    expect(f.values.method).toBe(\"average_billed\");\n    expect(f.values.includes_carried_forward).toBe(true);\n    expect(f.draft).toMatch(/carried forward/);\n  });\n\n  it(\"no caveat when nothing was carried forward\", () => {\n    expect(v(kesc0008(), \"Q8\").cleared_later).toEqual([]);\n    expect(computeFacts(iescoBill(), \"Q11\").values.includes_carried_forward).toBe(false);\n  });\n});\nEOF\nnpx vitest run lib/level2/calculators.test.ts 2>&1 | grep -E \"Tests|✗|FAIL\" | head"
}
```

</details>

<details><summary>Result</summary>

```
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  lib/level2/calculators.test.ts > carried-forward unpaid bills (IESCO history amounts include arrears) > Q8: unpaid months cleared by a later, larger bill that was paid
 FAIL  lib/level2/calculators.test.ts > carried-forward unpaid bills (IESCO history amounts include arrears) > Q11: average of printed amounts, with a carry-forward caveat
 FAIL  lib/level2/calculators.test.ts > carried-forward unpaid bills (IESCO history amounts include arrears) > no caveat when nothing was carried forward
      Tests  3 failed | 41 passed (44)
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/level2/calculators.ts'\ns=open(p).read()\ns=s.replace('''function q8(bill: Bill): Facts {''','''/**\n * IESCO/LESCO history bill amounts include unpaid amounts carried forward. An unpaid month\n * counts as cleared later when the following bills are at least as large (still unpaid)\n * until one is paid in full.\n */\nexport function clearedLater(window: Dated[]): { month: string; cleared_in: string }[] {\n  const out: { month: string; cleared_in: string }[] = [];\n  window.forEach((h, i) => {\n    if (outcome(h) !== \"unpaid\") return;\n    let prev = h.billed_amount!;\n    for (let j = i + 1; j < window.length; j++) {\n      const next = window[j];\n      if (next.month !== addMonths(window[j - 1].month, 1) || next.billed_amount == null || next.billed_amount < prev - 1) return;\n      const o = outcome(next);\n      if (o === \"unpaid\") {\n        prev = next.billed_amount;\n        continue;\n      }\n      if (o === \"paid_in_full\" || o === \"paid_more\") out.push({ month: monthName(h.month), cleared_in: monthName(next.month) });\n      return;\n    }\n  });\n  return out;\n}\n\nfunction q8(bill: Bill): Facts {''')\nold_start=s.index('''  const draft = [\n    allPaid ? \"Yes, as far as the bill shows.\"''')\nold_end=s.index('''  return facts(\"Q8\", draft, {''')\ns=s[:old_start]+'''  const cleared = clearedLater(window);\n  const clearedSet = new Set(cleared.map((c) => c.month));\n  const stillUnpaid = of(\"unpaid\").filter((r) => !clearedSet.has(r.month));\n  const verdict = allPaid\n    ? \"Yes, as far as the bill shows.\"\n    : !stillUnpaid.length && !counts.partly_paid\n      ? \"Not always on time, but the missed bills appear to have been paid later.\"\n      : \"No, not every bill was paid in full.\";\n\n  const draft = [\n    verdict,\n    notShown\n      ? `The bill shows bill and payment amounts for only ${plural(shown.length, \"month\")} (${span(shownRows)}); the other ${notShown} aren't shown.`\n      : `The bill shows bill and payment amounts for ${plural(shown.length, \"month\")} (${span(shownRows)}).`,\n  ];\n  const paidFull = counts.paid_in_full + counts.paid_more;\n  if (paidFull) draft.push(`${paidFull === shown.length - counts.nothing_due && allPaid ? \"All\" : paidFull} ${paidFull === 1 ? \"was\" : \"were\"} paid in full${counts.paid_more ? ` (in ${list(of(\"paid_more\").map((r) => r.month))} you paid more than that month's bill: ${list(of(\"paid_more\").map((r) => `${pkr(r.payment!)} against ${pkr(r.billed!)}`))})` : \"\"}.`);\n  if (counts.unpaid) draft.push(`No payment is shown for ${list(of(\"unpaid\").map((r) => `${r.month} (bill ${pkr(r.billed!)})`))}.`);\n  const byClearMonth = new Map<string, string[]>();\n  for (const c of cleared) byClearMonth.set(c.cleared_in, [...(byClearMonth.get(c.cleared_in) ?? []), c.month]);\n  for (const [paidIn, months] of byClearMonth) {\n    const paidRow = rows.find((r) => r.month === paidIn)!;\n    draft.push(`The ${paidIn} bill (${pkr(paidRow.billed!)}) was larger and was paid in full, which suggests the unpaid amount for ${list(months)} was carried forward and cleared then.`);\n  }\n  if (counts.partly_paid) draft.push(`${list(of(\"partly_paid\").map((r) => `${r.month}`))} ${counts.partly_paid === 1 ? \"was\" : \"were\"} only partly paid (${list(of(\"partly_paid\").map((r) => `${pkr(r.payment!)} of ${pkr(r.billed!)}`))}).`);\n  if (counts.nothing_due) draft.push(`In ${list(of(\"nothing_due\").map((r) => r.month))} the bill was zero or a credit, so nothing was due.`);\n  if (bill.arrears != null && bill.arrears >= 1) {\n    draft.push(stillUnpaid.length\n      ? `${list(stillUnpaid.map((r) => r.month))} ${stillUnpaid.length === 1 ? \"is\" : \"are\"} not shown as paid, and this bill carries arrears of ${pkr(bill.arrears)}.`\n      : `This bill also carries arrears of ${pkr(bill.arrears)}.`);\n  }\n\n'''+s[old_end:]\ns=s.replace('''    rows: shown,\n    arrears: bill.arrears,''','''    cleared_later: cleared,\n    still_
… [1241 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
Tests  57 passed (57)
```

</details>

### 🤖 Claude

Now fix the draft-only run being reported as "model", then rerun draft-only and check the Q8/Q11 wording across all 10 bills.

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/generate.ts'\ns=open(p).read()\ns=s.replace('''  const phrase: Phrase = draftOnly ? async (f) => f.draft : makePhraser({ root: APP_ROOT });''','''  const phrase: Phrase | null = draftOnly ? null : makePhraser({ root: APP_ROOT });''')\ns=s.replace('''    const answer = await phraseFacts(facts, phrase);''','''    const answer: Answer = phrase\n      ? await phraseFacts(facts, phrase)\n      : { question_id: facts.question_id, answer: facts.draft, source: \"draft\", problems: [], facts };''')\nopen(p,'w').write(s)\nEOF\nnpm run generate -- --draft-only 2>&1 | tail -4 && rm -rf .cache/generate/answers && node -e '\nconst {parse}=require(\"csv-parse/sync\");const r=parse(require(\"fs\").readFileSync(\"../output/level2.csv\",\"utf8\"),{columns:true});\nfor (const x of r) if ([\"Q8\",\"Q11\"].includes(x.question_id)) console.log(x.bill_id,x.question_id,\":\",x.answer,\"\\n\")'"
}
```

</details>

<details><summary>Result</summary>

```
Level 2: 120 questions; draft answers only
  answers: 0 model, 0 after retry, 120 draft fallback (0 cached)
Wrote output/level2.csv: 120 rows, valid.
IESCO_0002 Q8 : No, not every bill was paid in full. The bill shows bill and payment amounts for 12 months (August 2025 to July 2026). 7 were paid in full. No payment is shown for September 2025 (bill PKR 32,414), February 2026 (bill PKR 6,844), March 2026 (bill PKR 13,546), May 2026 (bill PKR 12,125) and July 2026 (bill PKR 28,959). The October 2025 bill (PKR 73,264) was larger and was paid in full, which suggests the unpaid amount for September 2025 was carried forward and cleared then. The April 2026 bill (PKR 20,670) was larger and was paid in full, which suggests the unpaid amount for February 2026 and March 2026 was carried forward and cleared then. The June 2026 bill (PKR 34,613) was larger and was paid in full, which suggests the unpaid amount for May 2026 was carried forward and cleared then. July 2026 is not shown as paid, and this bill carries arrears of PKR 31,203. 

IESCO_0002 Q11 : Estimate: set aside about PKR 26,667 a month. That is the average of the 12 monthly bill amounts printed in the history (August 2025 to July 2026), which total PKR 320,007. Some printed amounts appear to include an unpaid earlier bill carried forward (for example October 2025, after no payment in September 2025), so this average may overstate your typical monthly cost. Future bills depend on your usage and on monthly adjustments, so the actual amounts will vary. 

IESCO_0003 Q8 : Yes, as far as the bill shows. The bill shows bill and payment amounts for 12 months (September 2025 to August 2026). All were paid in full (in September 2025, October 2025, January 2026 and February 2026 you paid more than that month's bill: PKR 850 against PKR 816, PKR 548 against PKR 506, PKR 732 against PKR 676 and PKR 775 against PKR 744). 

IESCO_0003 Q11 : Estimate: set aside about PKR 892 a month. That is the average of the 12 monthly bill amounts printed in the history (September 2025 to August 2026), which total PKR 10,698. Future bills depend on your usage and on monthly adjustments, so the actual amounts will vary. 

IESCO_0005 Q8 : Not always on time, but the missed bills appear to have been paid later. The bill shows bill and payment amounts for 12 months (September 2025 to August 2026). 11 were paid in full. No payment is shown for May 2026 (bill PKR 3,134). The June 2026 bill (PKR 7,601) was larger and was paid in full, which 
… [4604 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/level2/calculators.ts'\ns=open(p).read()\nold='''  if (counts.nothing_due) draft.push(`In ${list(of(\"nothing_due\").map((r) => r.month))} the bill was zero or a credit, so nothing was due.`);'''\nnew='''  if (counts.nothing_due) {\n    const paidAnyway = of(\"nothing_due\").filter((r) => r.payment != null && r.payment > 0);\n    draft.push(`In ${list(of(\"nothing_due\").map((r) => r.month))} the bill was zero or a credit, so nothing was due${paidAnyway.length ? `, though a payment was still made (${list(paidAnyway.map((r) => `${pkr(r.payment!)} in ${r.month}`))})` : \"\"}.`);\n  }'''\nassert old in s\ns=s.replace(old,new)\nopen(p,'w').write(s)\nEOF\nnpx vitest run lib/level2 2>&1 | grep -E \"Tests\"; npm run generate 2>&1 | tail -12"
}
```

</details>

<details><summary>Result</summary>

```
Tests  57 passed (57)
  KESC_0003: clean
  KESC_0005: clean [null: previous_reading, current_reading]
  KESC_0006: clean
  LESCO_0001: clean
  LESCO_0002: clean
  LESCO_0008: clean [null: arrears]

Wrote output/level1.csv: 10 rows, valid. Review saved to source/.cache/generate/review.json

Level 2: 120 questions; phrasing with gpt-5.4-mini, prompt answer v1
  answers: 120 model, 0 after retry, 0 draft fallback (0 cached)
Wrote output/level2.csv: 120 rows, valid.
```

</details>

### 🤖 Claude

All 120 phrased answers passed the guards on the first try. Checking that Level 1 didn't change, then reading a sample across providers.

<details><summary>🔧 Bash</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && git diff --stat output/level1.csv; node -e '\nconst {parse}=require(\"~/code/app-challenge-01/source/node_modules/csv-parse/dist/cjs/sync.cjs\");const r=parse(require(\"fs\").readFileSync(\"output/level2.csv\",\"utf8\"),{columns:true});\nconst pick={IESCO_0002:\"Q1 Q3 Q4 Q6 Q8 Q10 Q11 Q12\",KESC_0005:\"Q1 Q2 Q5 Q7 Q9 Q11\",LESCO_0008:\"Q3 Q4 Q12\",LESCO_0002:\"Q8 Q9\",LESCO_0001:\"Q4\"};\nfor (const x of r) if ((pick[x.bill_id]||\"\").split(\" \").includes(x.question_id)) console.log(x.bill_id,x.question_id,\":\",x.answer,\"\\n\")'"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0002 Q1 : This is a standard connection, not a net-metered (solar) one. The bill shows no sign of net metering: no "net metering" text, no export (solar) meter register, no net-metering credit line, and no negative units in the consumption history. It shows a single import register for electricity drawn from the grid. 

IESCO_0002 Q3 : You are being charged PKR 370.76 as a fuel price adjustment (FPA) for June 2026. It relates to fuel costs for Jun-26 and is being charged on this August 2026 bill. It is shown separately from the current bill and added to the amount payable. 

IESCO_0002 Q4 : If you pay after the due date of 24 August 2026, a late payment surcharge will be added to the PKR 69,897 payable within the due date. For the amount printed as "Till 27-AUG-26", the surcharge is PKR 1,491 and the total payable is PKR 71,388. For the amount printed as "After 27-AUG-26", the surcharge is PKR 2,981 and the total payable is PKR 72,878. The longer you wait, the higher the surcharge. 

IESCO_0002 Q6 : Your average monthly usage over the 12 months before this bill, from August 2025 to July 2026, is 344.1 units. This month’s usage is 676 units, which is 331.9 units above that average, or 96.5% higher. Including this month, the 13-month average is 369.6 units. 

IESCO_0002 Q8 : No, not every bill was paid in full. The bill shows 12 months from August 2025 to July 2026, and 7 were paid in full; the payments were compared with each month’s bill, and a payment within PKR 1 counted as paid in full. No payment is shown for September 2025 (PKR 32,414), February 2026 (PKR 6,844), March 2026 (PKR 13,546), May 2026 (PKR 12,125), and July 2026 (PKR 28,959); September 2025 was cleared in October 2025, February 2026 and March 2026 were cleared in April 2026, and May 2026 was cleared in June 2026. July 2026 is still unpaid, and the bill carries arrears of PKR 31,203. 

IESCO_0002 Q10 : You should expect about 344 units in September 2026. This is an estimate based on the 12-month average from August 2025 to July 2026, which is 344.1 units, rounded. As a seasonal cross-check, you used 597 units in September 2025, so if last year’s pattern repeats, next month could be closer to that level. 

IESCO_0002 Q11 : Estimate: you should set aside about PKR 26,667 a month. This is the average of the 12 monthly bill amounts printed in the history from August 2025 to July 2026, which total PKR 320,007. Some printed amounts appear to include an unpaid earlier bill carried forward, f
… [4922 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && python3 - <<'EOF'\np='lib/level2/calculators.ts'\ns=open(p).read()\nold='''      const when = t.label ? `For the amount printed as \"${t.label}\"` : \"Late\";'''\nnew='''      const when = t.label && readableLabel(t.label) ? `For the amount printed as \"${t.label}\"` : `For the ${ORDINALS[i] ?? \"next\"} late payment amount`;'''\nassert old in s\ns=s.replace(old,new)\ns=s.replace('''    ...tiers.map((t) => {''','''    ...tiers.map((t, i) => {''')\ns=s.replace('''interface Tier {''','''const ORDINALS = [\"first\", \"second\", \"third\", \"fourth\"];\nconst MONTH_ABBR = /\\\\b\\\\d{1,2}(?:st|nd|rd|th)?[- /]?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i;\n\n/** A late-payment label is quoted only if its date reads cleanly (\"after 24-Apr-26\", \"Upto 04/05/26\"); OCR-garbled labels are not. */\nexport function readableLabel(label: string): boolean {\n  return MONTH_ABBR.test(label) || /\\\\b\\\\d{1,2}\\\\/\\\\d{1,2}\\\\/\\\\d{2,4}\\\\b/.test(label);\n}\n\ninterface Tier {''')\ns=s.replace('''    month_as_printed: bill.fpa.month_text,\\n''','')\nopen(p,'w').write(s)\n\nt='lib/level2/calculators.test.ts'\ns=open(t).read()\ns+='''\ndescribe(\"Q4 label readability\", () => {\n  it(\"quotes labels with a clean date, not OCR-garbled ones\", async () => {\n    const { readableLabel } = await import(\"./calculators\");\n    expect(readableLabel(\"Amount Payable after 24-Apr-26 with 10% LPS\")).toBe(true);\n    expect(readableLabel(\"Till 27-AUG-26\")).toBe(true);\n    expect(readableLabel(\"Upto 04/05/26\")).toBe(true);\n    expect(readableLabel(\"Till 01--CT\")).toBe(false);\n    const bill = iescoBill({ late_payable_amounts: [{ label: \"Till 01--CT\", amount: 51800 }, { label: \"After 01--CT\", amount: 53300 }] });\n    const f = computeFacts(bill, \"Q4\");\n    expect(f.draft).not.toMatch(/01--CT/);\n    expect(f.draft).toMatch(/first late payment amount/);\n  });\n});\n'''\nopen(t,'w').write(s)\nEOF\nnpx vitest run lib/level2 2>&1 | grep -E \"Tests|FAIL\""
}
```

</details>

<details><summary>Result</summary>

```
Tests  58 passed (58)
```

</details>

### 🤖 Claude

Also keep the garbled label out of the facts, so the model can't quote it:

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/level2/calculators.ts'\ns=open(p).read()\nfor old,new in [('''      label: l?.label ?? null,''','''      label: l && readableLabel(l.label) ? l.label : null,'''),\n('''      const when = t.label && readableLabel(t.label) ? `For the amount printed as \"${t.label}\"`''','''      const when = t.label ? `For the amount printed as \"${t.label}\"`''')]:\n    assert old in s; s=s.replace(old,new)\nopen(p,'w').write(s)\nEOF\nnpx vitest run lib/level2 2>&1 | grep -E \"Tests|FAIL\""
}
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/prompts/answer.md</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/prompts/answer.md",
  "old_string": "<!-- version: 1 -->",
  "new_string": "<!-- version: 2 -->"
}
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/prompts/answer.md</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/prompts/answer.md",
  "old_string": "2. **Lead with the answer.** The first sentence answers the question directly (yes/no, the month, the amount, the estimate).\n3. **Keep every point of the draft**: the main figures, the months, the interpretation used, and every caveat (estimate, net metering, values the bill doesn't show). You may reorder and reword, and drop repeated wording.",
  "new_string": "2. **Lead with the answer.** The first sentence answers the question directly: yes/no only for yes/no questions; otherwise the month, the amount or the estimate.\n3. **Keep every point of the draft**: the main figures, the months, the interpretation used, and every caveat (estimate, net metering, values the bill doesn't show). You may reorder and reword, and drop repeated wording.\n4. **Keep the draft's certainty.** Where the draft hedges (\"suggests\", \"appears\", \"about\", \"roughly\"), keep the hedge; never turn an inference into a fact.\n5. **Printed vs worked out.** Only values the draft says are printed come from the bill. Averages, differences, percentages, totals and estimates were worked out from the bill: never say \"the bill shows\" them.\n6. **Months** in full (\"June 2026\"), never as printed codes (\"Jun-26\")."
}
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "python3 - <<'EOF'\nimport re\np='prompts/answer.md'\ns=open(p).read()\n# renumber rules after the inserted ones\nlines=s.split('\\n'); n=0; out=[]\nfor l in lines:\n    m=re.match(r'^(\\d+)\\. (.*)',l)\n    if m: n+=1; l=f\"{n}. {m.group(2)}\"\n    out.append(l)\nopen(p,'w').write('\\n'.join(out))\nEOF\ngrep -n \"^[0-9]*\\.\" prompts/answer.md | cut -c1-60; npm run generate 2>&1 | tail -4"
}
```

</details>

<details><summary>Result</summary>

```
Tests  58 passed (58)
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/prompts/answer.md has been updated successfully. (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/prompts/answer.md has been updated successfully. (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
8:1. **Numbers.** Use only numbers that appear in the facts 
9:2. **Lead with the answer.** The first sentence answers th
10:3. **Keep every point of the draft**: the main figures, t
11:4. **Keep the draft's certainty.** Where the draft hedges
12:5. **Printed vs worked out.** Only values the draft says 
13:6. **Months** in full ("June 2026"), never as printed cod
14:7. **Estimates.** If `estimate` is true, say clearly that
15:8. **Interpretation.** If `interpretation` is set, state 
16:9. **Missing data.** If `available` is false, say plainly
17:10. **Only the bill.** No outside tariff rates, no advice
18:11. **Printed labels.** When the draft quotes a label pri
19:12. **No personal identifiers**: never mention names, add
20:13. **English only**, 2–5 sentences, no headings, no bull

Level 2: 120 questions; phrasing with gpt-5.4-mini, prompt answer v2
  answers: 120 model, 0 after retry, 0 draft fallback (0 cached)
Wrote output/level2.csv: 120 rows, valid.
```

</details>

### 🤖 Claude

v2 also passes the guards on all 120. Re-checking the flagged cases, and scanning all answers for the specific failure patterns:

<details><summary>🔧 Bash</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && node -e '\nconst {parse}=require(\"~/code/app-challenge-01/source/node_modules/csv-parse/dist/cjs/sync.cjs\");const r=parse(require(\"fs\").readFileSync(\"output/level2.csv\",\"utf8\"),{columns:true});\nconst pick={IESCO_0002:\"Q3 Q8\",KESC_0005:\"Q5\",LESCO_0008:\"Q12\",LESCO_0001:\"Q4\",KESC_0002:\"Q10 Q11\",IESCO_0003:\"Q2 Q7\"};\nfor (const x of r) if ((pick[x.bill_id]||\"\").split(\" \").includes(x.question_id)) console.log(x.bill_id,x.question_id,\":\",x.answer,\"\\n\");\nconsole.log(\"--- scans\");\nfor (const x of r) { const a=x.answer;\n if (/[A-Z][a-z]{2}-\\d\\d\\b/.test(a) && !/printed|LPS|after|Till|Upto/i.test(a)) console.log(\"month code:\",x.bill_id,x.question_id);\n if (/^(Yes|No)\\b/.test(a) && [\"Q2\",\"Q3\",\"Q4\",\"Q6\",\"Q7\",\"Q10\",\"Q11\",\"Q12\"].includes(x.question_id)) console.log(\"yes/no lead:\",x.bill_id,x.question_id, a.slice(0,60));\n if (/bill shows (this|that|an? (increase|decrease|average))|shows this as/i.test(a)) console.log(\"attrib:\",x.bill_id,x.question_id);\n if (/--CT/.test(a)) console.log(\"garbled:\",x.bill_id,x.question_id);\n if (x.answer.split(/(?<=[.!?])\\s/).length>7) console.log(\"long:\",x.bill_id,x.question_id,x.answer.length);\n}'"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0002 Q3 : You are being charged PKR 370.76 as a fuel price adjustment (FPA) for June 2026. It relates to fuel costs for June 2026 and is charged on this August 2026 bill. It is shown separately from the current bill and added to the amount payable. 

IESCO_0002 Q8 : No, not every bill was paid in full. Looking at the 12 months shown, 7 were paid in full, and the unpaid months are September 2025, February 2026, March 2026, May 2026 and July 2026. The bill suggests September 2025 was cleared in October 2025, February 2026 and March 2026 were cleared in April 2026, and May 2026 was cleared in June 2026, while July 2026 is still unpaid; the bill also carries arrears of PKR 31,203. 

IESCO_0003 Q2 : September 2025 had the highest units consumed. In the 12 months before this bill, from September 2025 to August 2026, it was 75 units. This bill's month, September 2026, has 58 units and is not higher, so the answer stays the same even if you include it. 

IESCO_0003 Q7 : In the 12 months before this bill, reading June–August versus December–February, you used 50 more units in summer than in winter. Summer (June 2026 48, July 2026 70, and August 2026 49) totalled 167 units, with an average of 55.7 a month. Winter (December 2025 40, January 2026 50, and February 2026 27) totalled 117 units, with an average of 39 a month, so that is about 16.7 more per month in summer. 

KESC_0002 Q10 : You should expect about 173 units in October 2026. This is an estimate based on the 12-month average from September 2025 to August 2026, which is 172.9 units, rounded. As a seasonal cross-check, you used 173 units in October 2025, the same month last year, so next month could be closer to that if the same pattern repeats. 

KESC_0002 Q11 : Estimate: set aside about PKR 8,215 a month. I read your question as asking for the average monthly cost over a year. The bill prints amounts for only 4 months — June 2026, July 2026, August 2026 and September 2026 — which works out to about PKR 47.51 per unit; multiplied by your average of 172.9 units a month over the 12 months before this bill, that gives about PKR 8,215 a month. Because the cost per unit changes with usage and monthly adjustments, this is approximate. 

KESC_0005 Q5 : Yes. This bill for April 2026 shows 286 units, compared with 214 units in April 2025, so you used 72 more units, which is 33.6% higher. 

LESCO_0001 Q4 : If you pay after 28 September 2026, a late payment surcharge will be added. The first late payment amount s
… [589 more characters truncated]
```

</details>

<details><summary>🔧 Bash</summary>

```
{
  "command": "cat >> source/docs/decisions/009-level2-answers.md <<'EOF'\n\n## Results (M6, 2026-12-05)\n\n`npm run generate` on the 10 test bills: 120/120 answers phrased by `gpt-5.4-mini` passed the guards on the first try (prompt `answer.md` v1 and v2); no retries, no draft fallbacks. Every question had the data it needed on every bill. 58 calculator, guard and retry tests.\n\nFound while reading the outputs (fixed before adopting):\n\n- **IESCO history bill amounts include unpaid amounts carried forward** (an unpaid month is followed by a larger bill that is paid in full). Q8 now reports such months as \"appear to have been cleared\" in the later month (`clearedLater`), and Q11 adds a caveat that the average may overstate the typical cost.\n- A credit month with a payment (bill −377, paid 30,000) now mentions the payment.\n- OCR-garbled late-payment labels (`Till 01--CT`) are not quoted; the tier is called \"the first/second late payment amount\".\n- Prompt v2: keep the draft's hedges, never say \"the bill shows\" a computed value, yes/no openers only for yes/no questions, full month names.\nEOF\npython3 - <<'EOF'\nimport re\np='PLAN.md'; s=open(p).read()\ns=s.replace(\"| M6 | **Level 2**: calculators, phrasing, guards, `level2.csv` | Sun 12:00 | ⬜ |\",\"| M6 | **Level 2**: calculators, phrasing, guards, `level2.csv` | Sun 12:00 | ✅ |\")\ns=s.replace(\"## M6 — Level 2\\n\",\"## M6 — Level 2 ✅\\n\")\nfor t in [\"Calculators for Q1–Q12\",\"Facts → phrasing prompt\",\"Guards: numbers\",\"Extend `generate`\",\"Read a sample of answers\",\"Commit `output/level2.csv`\"]:\n    s=s.replace(f\"- [ ] {t}\",f\"- [x] {t}\")\ns=s.replace(\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n\",\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n- **Sat 15:00**: M6 done. Interpretations agreed with the user and recorded in record 009 (12 months before the bill month; Q9 = bill month + 2 before; Q10 = 12-month average + same month last year; Q11 KE = cost per unit × average units; Q12 = this bill's month). `lib/level2/`: calculators (facts + deterministic draft), guards (numbers ⊆ facts, identifiers, English), phrasing with `prompts/answer.md` v2, retry once then draft fallback. `generate` writes `output/level2.csv` (120 rows, validated); answers cached in `.cache/generate/answers/`; `--draft-only` runs without the model. 120/120 model answers passed guards first time. Found and handled: IESCO history amounts include carried-forward unpaid bills (Q8/Q11). Next: M7.\\n\",1)\nopen(p,'w').write(s)\nEOF\ncd source && python3 - <<'EOF'\np='prompts/README.md'; s=open(p).read()\ns+=\"- `answer.md`: phrases a Level 2 answer from facts computed in code (`lib/level2/calculators.ts`), keeping every number exactly (record 009). Answers are checked by `lib/level2/guards.ts`; a failure is retried once, then the code-built draft is used.\\n\"\nopen(p,'w').write(s)\nEOF\ncd .. && python3 - <<'EOF'\np='CLAUDE.md'; s=open(p).read()\nold=\"- `npm run generate`: verified extraction of `context/test/bills` → `output/level1.csv` (`-- --only A,B`, `--fresh` to ignore the cache, `--bills/--templates/--out <dir>`); cached extractions and `review.json` in `.cache/generate/`\"\nnew=\"- `npm run generate`: verified extraction of `context/test/bills` → `output/level1.csv`, then Level 2 answers → `output/level2.csv` (`-- --only A,B`, `--fresh` to ignore the caches, `--draft-only` for Level 2 without the phrasing model, `--bills/--templates/--out <dir>`); caches, `review.json` and `level2-review.json` in `.cache/generate/`\"\nassert old in s; s=s.replace(old,new)\ns=s.replace(\"- Which printed line maps to which Level 1 field, per layout (KE, IESCO/LESCO AMI, older LESCO), follows [008](source/docs/decisions/008-level1-layout-mapping.md).\",\"- Which printed line maps to which Level 1 field, per layout (KE, IESCO/LESCO AMI, older LESCO), follows [008](source/docs/de
… [860 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
21:| M6 | **Level 2**: calculators, phrasing, guards, `level2.csv` | Sun 12:00 | ✅ |
27:If time runs short, the cut order is: stretch goals → Vercel deployment (M8 hosting) → second read limited to failing/high-value fields (M4) → UI polish. Never cut: M5, M6, README, `.env.example`.
86:## M6 — Level 2 ✅
      Tests  258 passed (258)
   Start at  14:58:57
   Duration  1.36s (tests 46%, import 42%, transform 10%, worker 2%)

Generating route types...
✓ Types generated successfully
> utility-bill-decoder@0.1.0 lint
> eslint

 M CLAUDE.md
 M PLAN.md
 M source/docs/decisions/README.md
 M source/lib/generate.test.ts
 M source/lib/generate.ts
 M source/prompts/README.md
 M source/scripts/generate.ts
?? output/level2.csv
?? source/docs/decisions/009-level2-answers.md
?? source/lib/level2/
?? source/prompts/answer.md
```

</details>

### 🤖 Claude

All checks pass (258 tests, typecheck, lint) and `level1.csv` is unchanged. Committing.

<details><summary>🔧 Bash</summary>

```
{
  "command": "git add -A && git commit -q -F - <<'EOF'\nM6: Level 2 calculators, phrasing, guards and output/level2.csv\n\n- lib/level2/calculators.ts: one pure calculator per question (Bill -> facts\n  + deterministic draft answer); interpretations in record 009\n- lib/level2/guards.ts: numbers must come from the facts, no identifiers,\n  English only, non-empty\n- lib/level2/answer.ts + prompts/answer.md v2: phrasing model, one retry\n  with the guard problems, then the draft as fallback\n- generate writes output/level2.csv (120 rows, validated), caches answers,\n  --draft-only runs without the model\n- Handles IESCO history amounts that include carried-forward unpaid bills\n  (Q8, Q11) and OCR-garbled late-payment labels (Q4)\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nEOF\ngit log --oneline -1"
}
```

</details>

<details><summary>Result</summary>

```
b4dae9a M6: Level 2 calculators, phrasing, guards and output/level2.csv
```

</details>

### 🤖 Claude

M6 is done and committed (`b4dae9a`). `npm run generate` now writes `output/level2.csv` as well: 120 rows, validated against the template, with `level1.csv` unchanged.

**How it works**
- **Calculators** (`source/lib/level2/calculators.ts`): one function per question. Each computes and rounds every number in code and builds a plain-English draft answer.
- **Phrasing** (`prompts/answer.md`, `gpt-5.4-mini`): the model rewrites the draft for clarity.
- **Guards**: every number in the answer must come from the computed facts, with no personal identifiers and English only. A failing answer is retried once, then the draft is used instead.
- **Your four choices** (all the recommended options) are recorded in decision record 009.

**Results**
- All 120 model answers passed the guards on the first try, with no retries and no fallbacks to the draft.
- Every test bill had the data each question needs.
- 258 tests pass, and typecheck and lint are clean.

**Found while reading the outputs, and fixed**
- **IESCO payment history:** IESCO history bill amounts include unpaid bills carried forward. On IESCO_0002, the September 2025 bill of PKR 32,414 was unpaid, and the October bill of PKR 73,264 was paid in full. Q8 now says such months "appear to have been cleared" later, rather than calling them simply unpaid. Q11 adds a caveat that the average of printed amounts may overstate the typical monthly cost.
- **Garbled labels:** one bill's late-payment labels came out garbled from extraction ("Till 01--CT"). Those labels are no longer quoted to the customer.
- **Prompt v2:** the model must keep hedges like "suggests" and "appears", never claim a computed number is printed on the bill, open with yes/no only for yes/no questions, and write months in full.

**Worth your attention**
- I read about 30 answers across the three providers, but I haven't read all 120. You may want to skim `output/level2.csv` for tone.
- The Q8 answer for IESCO_0002 is accurate but dense. The 2–5 sentence limit makes the model drop the bill amounts behind the "cleared later" reasoning.
- `npm run generate -- --draft-only` produces Level 2 without the phrasing model, which is a fallback if the API is unavailable.

Next is M7, the web app.

### 🧑 User

what's the phrasing model?

### 🤖 Claude

The phrasing model is **`gpt-5.4-mini`**. It's set by the `ANSWER_MODEL` env var, and `gpt-5.4-mini` is the default in `source/lib/config.ts`.

It only rewords. The code computes every number and writes a draft answer, and the model turns that draft into clearer English. A guard then rejects any answer that contains a number not in the computed facts. A rejected answer is retried once, and if it fails again the code's draft is used.

It was chosen in decision record 003. In the extraction comparison it was the weakest reader of the bills (46 of 65 values matched the majority). That's why it isn't used for reading bills or for arithmetic, but it's fast and cheap, which is enough for rewording. In the M6 run, all 120 of its answers passed the guards on the first try.
