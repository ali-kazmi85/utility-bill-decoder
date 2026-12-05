# M3 Extraction v1 and eval set

Session `54da9f2e-2f5f-4192-b9e7-74aee1eb91f0`, started Sat 2026-12-05 13:45 PKT.

### 🧑 User

start M3

<details><summary>🔧 Bash: Read plan, branch state, and layout</summary>

```
{
  "command": "cat PLAN.md && git branch -a && git log --oneline -3 && ls source source/lib source/scripts source/docs/decisions 2>/dev/null; cat ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/memory/*.md",
  "description": "Read plan, branch state, and layout"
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
| M3 | Extraction v1 + eval set | Sat 21:00 | ⬜ |
| M4 | Verification: checks, second read, reconciliation | Sat 23:59 | ⬜ |
| M5 | **Level 1 CSV generated** for the test bills | Sun 01:00 | ⬜ |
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
… [9423 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read decision records</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat docs/decisions/001-architecture.md docs/decisions/003-model-selection.md docs/decisions/004-verification.md docs/decisions/005-net-metered-and-meter-change-bills.md docs/decisions/006-testing-strategy.md",
  "description": "Read decision records"
}
```

</details>

<details><summary>🔧 Bash: Read core lib code and layout</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat lib/schema.ts lib/config.ts lib/openai.ts package.json scripts/README.md; ls -R prompts evals lib/fixtures docs/trajectory | head -50",
  "description": "Read core lib code and layout"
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
… [16643 more characters truncated]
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
… [11928 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read bill/normalise code and data inventory</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && cat source/lib/bill.ts source/lib/normalise.ts | head -400; cat source/prompts/README.md source/evals/README.md; ls -la context/train/bills context/test/bills context/research context/test/csv; ls ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/ | head; ls source/.env* ",
  "description": "Read bill/normalise code and data inventory"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Raw model extraction → normalised `Bill` (records 001, 005).
 * Reformatting and the guide's sign/skip rules only; no amount is recalculated.
 */
import { parseAmount, parseDate, parseMonth, parseNumber } from "./normalise";
import type { Bill, RawExtraction } from "./schema";

type HistoryMonth = Bill["history"][number];

function text(s: string | null): string | null {
  const t = s?.trim();
  return t ? t : null;
}

/** Guide §5.3: skip lines printed blank or as 0. Subsidies are recorded as negative (§5.4). */
function lineItems<T extends { label: string; amount: string | null; type: string }>(items: T[]) {
  return items.flatMap(({ amount, ...rest }) => {
    const n = parseAmount(amount);
    if (n == null || n === 0) return [];
    return [{ ...rest, label: rest.label.trim(), amount: rest.type === "subsidy" ? -Math.abs(n) : n }];
  });
}

function amounts(items: { label: string; amount: string | null }[]) {
  return items.flatMap(({ label, amount }) => {
    const n = parseAmount(amount);
    return n == null ? [] : [{ label: label.trim(), amount: n }];
  });
}

/**
 * Bills print history in up to two tables (KE: a units chart and a billing table).
 * Rows for the same month are merged, keeping the first printed value per column.
 * Sorted oldest first; rows whose month can't be read are kept at the end.
 */
function history(rows: RawExtraction["history"]): HistoryMonth[] {
  const byMonth = new Map<string, HistoryMonth>();
  const undated: HistoryMonth[] = [];

  for (const row of rows) {
    const monthText = row.year ? `${row.month} ${row.year}` : row.month;
    const entry: HistoryMonth = {
      month: parseMonth(monthText),
      month_text: row.month.trim(),
      units: parseNumber(row.units),
      billed_amount: parseAmount(row.billed_amount),
      payment: parseAmount(row.payment),
      status: text(row.status),
    };
    if (!entry.month) {
      undated.push(entry);
      continue;
    }
    const existing = byMonth.get(entry.month);
    if (!existing) {
      byMonth.set(entry.month, entry);
      continue;
    }
    existing.units ??= entry.units;
    existing.billed_amount ??= entry.billed_amount;
    existing.payment ??= entry.payment;
    existing.status ??= entry.status;
  }

  const dated = [...byMonth.values()].sort((a, b) => a.month!.localeCompare(b.month!));
  return [...dated, ...undated];
}

export function normaliseExtraction(raw: RawExtraction): Bill {
  return {
    provider: raw.provider,
    tariff: text(raw.ta
… [8330 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Check env files, guide size, fixture</summary>

```
{
  "command": "ls -a . source | grep -i env; textutil -convert txt -stdout \"context/AI App Challenge — Participant Guide.docx\" 2>/dev/null | sed -n '1,400p' | grep -n \"\" | sed -n '1,30p'; textutil -convert txt -stdout \"context/AI App Challenge — Participant Guide.docx\" | wc -l; cat source/lib/fixtures/raw-kesc-0008.ts | head -80",
  "description": "Check env files, guide size, fixture"
}
```

</details>

<details><summary>Result</summary>

```
.env
.env.example
next-env.d.ts
1:10P App Challenge — Challenge 001   Participant Guide 
2:Challenge 001: Utility Bill Decoder
3:1. The challenge
4:Over one weekend, build an AI-powered app that reads an electricity bill, pulls out its details and explains them in plain language.
5:Most people find their electricity bill hard to follow. It mixes tariff slabs, taxes, fuel adjustments and many line items, and each provider lays it out differently. The input is a K-Electric, LESCO or IESCO bill as a scanned image, screenshot or photo. Layouts vary: some bills are tilted or partly in Urdu, and names, addresses and ID numbers are covered with grey boxes.
6:1.1 What you build
7:Your project has three parts. All three are required.
8:Part
9:Task
10:Output
11:Level 1: Extraction
12:Extract non-identifying billing details, readings, charges, taxes and payable amounts
13:One JSON object per bill, in level1.csv
14:Level 2: Explanation and questions
15:Answer customer questions using the bill. Some answers need calculations or estimates
16:One text answer per bill and question, in level2.csv
17:The app
18:A user interface where someone uploads a bill, sees the extracted details and asks questions
19:A working UI, described in section 7
20:Your solution generates both CSV files by running on the test bills. The app uses the same extraction and answering logic.
21:2. Schedule and links
22:All data is released when the challenge opens on Friday. Submissions close Sunday at 11:59 PM PKT.
23:When (PKT)
24:What to do
25:Friday 04/12/2026
26:Challenge opens. Download the training bills, test bills and CSV templates. Set up an API key for your chosen AI platform like Anthropic, OpenAI, Grok etc.
27:Friday → Sunday
28:Build your solution and app, then run it on the test bills to generate both CSV files.
29:Sunday 06/12/2026, 11:59 PM
30:Submission deadline. Late submissions aren't accepted.
     242
/**
 * A model-style raw extraction of training bill KESC_0008 (values as printed),
 * used to test normalisation and Level 1 projection. The Level 1 values match the
 * participant guide's worked example (§5.5, §6.2). No personal identifiers.
 */
import type { RawExtraction } from "../schema";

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
  units_consumed: 
… [3476 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read the participant guide's rules sections</summary>

```
{
  "command": "textutil -convert txt -stdout \"context/AI App Challenge — Participant Guide.docx\" | sed -n '60,242p'",
  "description": "Read the participant guide's rules sections"
}
```

</details>

<details><summary>Result</summary>

```
•	bill_id is the image file name without its extension: KESC_0002 means bills/KESC_0002.png. K-Electric file names use KESC, but the JSON provider value is KE.
	•	level1.csv has one row per test bill (10 rows). Your solution writes the bill's Level 1 JSON into the json column.
	•	level2.csv has one row per bill and question. Every bill gets the same 12 questions (Q1 to Q12), so there are 120 rows. Your solution writes its answer into the answer column.
bill_id,json IESCO_0002, KESC_0002, ...

bill_id,question_id,question,answer IESCO_0002,Q1,<question 1>, IESCO_0002,Q2,<question 2>, ...
5. Level 1: Extract bill details
For each bill, return one JSON object with the bill's details. Include every field shown below, even when its value is null.
5.1 JSON format
This is a type template. Replace the placeholders with values read from the bill, using numbers for numeric fields, not quoted strings.
{   "provider": "KE | LESCO | IESCO",   "tariff": "string",   "sanctioned_load_kw": "number",   "bill_month": "YYYY-MM",   "reading_date": "YYYY-MM-DD",   "issue_date": "YYYY-MM-DD",   "due_date": "YYYY-MM-DD",   "previous_reading": "number",   "current_reading": "number",   "units_consumed": "number",   "charges": [     { "type": "energy | fixed | fpa | quarterly_adjustment | surcharge | meter_rent | subsidy | other",       "amount": "number" }   ],   "total_charges": "number",   "taxes": [     { "type": "gst | electricity_duty | income_tax | municipal_tax | other_tax", "amount": "number" }   ],   "total_taxes": "number",   "current_bill": "number",   "arrears": "number",   "payable_within_due_date": "number",   "payable_after_due_date": "number" }
5.2 General rules
	•	Extract values as printed. Don't recalculate, round or correct bill amounts.
	•	Amounts are numbers in PKR. Remove currency labels and commas: Rs. 19,964 becomes 19964.
	•	Credits and subsidies are negative. 38209CR becomes -38209.
	•	Use the required date formats. 22nd Sep 2026 becomes 2026-09-22; MAR 2026 becomes 2026-03.
	•	Use null for unavailable values: not printed, blank, covered by a grey box, or unreadable. A correct null is scored as correct. Don't guess. Use [] for an empty list.
	•	Exclude personal identifiers. Don't return names, addresses, CNIC, account, reference, consumer or meter numbers.
5.3 What to return for each field
Field
What to return
provider
One of KE, LESCO or IESCO
tariff
The tariff code exactly as printed, such as A1-R or A-1a(01)
sanctioned_load_kw
Sanctioned load in kW, la
… [9307 more characters truncated]
```

</details>

### 🤖 Claude

Reading M3 context done (plan, decisions, schema, guide). Now surveying the 10 test bills' layouts (no values recorded), then I'll write the prompt, extraction call, golden files and eval.

<details><summary>🔧 Bash: List image sizes and make downscaled survey copies</summary>

```
{
  "command": "S=/private/tmp/claude-502/s/[number]/scratchpad/survey && mkdir -p $S && for f in context/test/bills/* context/train/bills/*; do n=$(basename $f); sips -g pixelWidth -g pixelHeight $f | tail -2 | tr '\\n' ' '; echo $n; sips -Z 1400 -s format jpeg $f --out $S/${n%.*}.jpg >/dev/null; done",
  "description": "List image sizes and make downscaled survey copies"
}
```

</details>

<details><summary>Result</summary>

```
pixelWidth: 910   pixelHeight: 1339 IESCO_0002.jpg
  pixelWidth: 1653   pixelHeight: 2339 IESCO_0003.png
  pixelWidth: 1700   pixelHeight: 2200 IESCO_0005.png
  pixelWidth: 1653   pixelHeight: 2339 KESC_0002.png
  pixelWidth: 1653   pixelHeight: 2339 KESC_0003.png
  pixelWidth: 1653   pixelHeight: 2339 KESC_0005.png
  pixelWidth: 1653   pixelHeight: 2339 KESC_0006.png
  pixelWidth: 1654   pixelHeight: 2339 LESCO_0001.png
  pixelWidth: 2382   pixelHeight: 3368 LESCO_0002.png
  pixelWidth: 1653   pixelHeight: 2337 LESCO_0008.png
  pixelWidth: 698   pixelHeight: 985 IESCO_0004.jpg
  pixelWidth: 1653   pixelHeight: 2339 KESC_0004.png
  pixelWidth: 1653   pixelHeight: 2339 KESC_0008.png
  pixelWidth: 1080   pixelHeight: 1198 LESCO_0005.png
  pixelWidth: 720   pixelHeight: 790 LESCO_0006.png
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0002.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0002.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0003.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0003.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0005.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0005.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0002.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0002.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0003.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0003.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0005.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0005.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0006.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0006.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0001.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0001.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0002.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0002.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0008.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0008.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0004.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/KESC_0004.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0004.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_0004.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0005.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0005.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0006.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_0006.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Bash: Check time, env keys, config, prior comparison script</summary>

```
{
  "command": "date; grep -o '^[A-Z_]*=' source/.env; cat source/.env.example; cat source/vitest.config.mts; cat .gitignore; ls source/docs/trajectory/model-comparison; sed -n 1,60p source/docs/trajectory/model-comparison/02_training_bills_agreement.py",
  "description": "Check time, env keys, config, prior comparison script"
}
```

</details>

<details><summary>Result</summary>

```
Sat Dec  5 13:46:44 PKT 2026
ugrep: warning: source/.env: No such file or directory
# Copy to .env and fill in. Never commit .env.

# OpenAI API key (required)
OPENAI_API_KEY=sk-your-key-here

# Models (optional; defaults shown). See docs/decisions/003-model-selection.md
EXTRACT_MODEL=gpt-6.2-sol
VERIFY_MODEL=gpt-6.2-astra
ANSWER_MODEL=gpt-5.4-mini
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
# Challenge materials (not committed)
context/

# Secrets
.env

# OS / editor
.DS_Store
01_known_values_kesc_0008.py
02_training_bills_agreement.py
README.md
import base64, json, os, sys, time, urllib.request, concurrent.futures as cf, collections
key = os.environ["OPENAI_API_KEY"]
bills = sys.argv[1].split(","); models = sys.argv[2].split(",")
F = ["tariff","sanctioned_load_kw","bill_month","due_date","previous_reading","current_reading","units_consumed",
     "total_charges","total_taxes","current_bill","arrears","payable_within_due_date","payable_after_due_date"]
prompt = ("Read this Pakistani electricity bill. Return ONLY a JSON object with keys: " + ", ".join(F) +
  ", tax_lines (list of numbers, each line in the tax/government section), history (list of {month:'YYYY-MM', units:number}). "
  "Dates YYYY-MM-DD, bill_month YYYY-MM. Numbers as JSON numbers exactly as printed, no commas; credits (CR) negative. "
  "null if not printed/blank/covered/unreadable. Do not guess.")
def call(m, path):
    img = base64.b64encode(open(path,"rb").read()).decode()
    mime = "image/jpeg" if path.endswith("jpg") else "image/png"
    body = {"model": m, "input": [{"role":"user","content":[{"type":"input_text","text":prompt},
            {"type":"input_image","image_url":f"data:{mime};base64,{img}","detail":"high"}]}]}
    req = urllib.request.Request("https://api.openai.com/v1/responses", json.dumps(body).encode(),
          {"Authorization":f"Bearer {key}","Content-Type":"application/json"})
    t=time.time()
    try: r = json.load(urllib.request.urlopen(req, timeout=300))
    except Exception as e: return None, str(e)[:80], 0
    txt = "".join(c.get("text","") for o in r.get("output",[]) if o.get("type")=="message" for c in o["content"])
    try: return json.loads(txt.strip().strip("`").removeprefix("json")), None, time.
… [1614 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Check whether the OpenAI key is in the environment</summary>

```
{
  "command": "echo \"key:${OPENAI_API_KEY:+set}\"; ls -a ~/code/app-challenge-01/source | grep env",
  "description": "Check whether the OpenAI key is in the environment"
}
```

</details>

<details><summary>Result</summary>

```
key:
.env.example
next-env.d.ts
```

</details>

<details><summary>🔧 Bash: Show variable names in root .env (values hidden)</summary>

```
{
  "command": "sed 's/=.*/=…/' .env",
  "description": "Show variable names in root .env (values hidden)"
}
```

</details>

<details><summary>Result</summary>

```
OPENAI_API_KEY=…
```

</details>

<details><summary>🔧 Bash: Check image detail and reasoning options in OpenAI SDK</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && grep -n \"detail\" node_modules/openai/resources/responses/responses.d.ts | grep -i \"'high'\\|original\\|auto\" | head; grep -n \"reasoning?:\" node_modules/openai/resources/responses/responses.d.ts | head -3; grep -n \"effort\" node_modules/openai/resources/shared.d.ts | head",
  "description": "Check image detail and reasoning options in OpenAI SDK"
}
```

</details>

<details><summary>Result</summary>

```
3488: * `response.incomplete_details.reason` set to `steered`, followed automatically by
3545:     * The detail level of the file to be sent to the model. Use `auto` to let the
3546:     * system select the detail level; for GPT-5.6 and later models, `auto` uses
3551:    detail?: 'auto' | 'low' | 'high';
3601:     * The detail level of the file to be sent to the model. Use `auto` to let the
3602:     * system select the detail level; for GPT-5.6 and later models, `auto` uses
3607:    detail?: 'auto' | 'low' | 'high';
8579:     * `response.incomplete_details.reason` set to `steered`, followed automatically by
990:    reasoning?: Shared.Reasoning | null;
2187:    reasoning?: ResponseConfigurationUpdateItem.Reasoning;
2230:    reasoning?: ResponseConfigurationUpdateItemParam.Reasoning;
295:     * Constrains effort on reasoning for reasoning models. Currently supported values
297:     * reasoning effort can result in faster responses and fewer tokens used on
302:    effort?: ReasoningEffort | null;
328: * Constrains effort on reasoning for reasoning models. Currently supported values
330: * reasoning effort can result in faster responses and fewer tokens used on
```

</details>

<details><summary>🔧 Bash: Inspect input image type and reasoning effort values</summary>

```
{
  "command": "grep -n \"interface ResponseInputImage\\b\" -A 30 node_modules/openai/resources/responses/responses.d.ts | head -40; sed -n 325,335p node_modules/openai/resources/shared.d.ts; grep -n \"export type ReasoningEffort\" -A2 node_modules/openai/resources/shared.d.ts",
  "description": "Inspect input image type and reasoning effort values"
}
```

</details>

<details><summary>Result</summary>

```
3652:export interface ResponseInputImage {
3653-    /**
3654-     * The detail level of the image to be sent to the model. One of `high`, `low`,
3655-     * `auto`, or `original`. Defaults to `auto`.
3656-     */
3657-    detail: ImageDetail;
3658-    /**
3659-     * The type of the input item. Always `input_image`.
3660-     */
3661-    type: 'input_image';
3662-    /**
3663-     * The ID of the file to be sent to the model.
3664-     */
3665-    file_id?: string | null;
3666-    /**
3667-     * The URL of the image to be sent to the model. A fully qualified URL or base64
3668-     * encoded image in a data URL.
3669-     */
3670-    image_url?: string | null;
3671-    /**
3672-     * Marks the exact end of a reusable prompt prefix. When `ttl` is omitted, the
3673-     * breakpoint inherits the request's `prompt_cache_options.ttl`; the boundary is
3674-     * not rounded to a token block.
3675-     */
3676-    prompt_cache_breakpoint?: ResponseInputImage.PromptCacheBreakpoint;
3677-}
3678-export declare namespace ResponseInputImage {
3679-    /**
3680-     * Marks the exact end of a reusable prompt prefix. When `ttl` is omitted, the
3681-     * breakpoint inherits the request's `prompt_cache_options.ttl`; the boundary is
3682-     * not rounded to a token block.
    summary?: 'auto' | 'concise' | 'detailed' | null;
}
/**
 * Constrains effort on reasoning for reasoning models. Currently supported values
 * are `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, and `max`. Reducing
 * reasoning effort can result in faster responses and fewer tokens used on
 * reasoning in a response. Not all reasoning models support every value. See the
 * [reasoning guide](https://developers.openai.com/api/docs/guides/reasoning) for
 * model-specific support.
 */
export type ReasoningEffort = 'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max' | null;
335:export type ReasoningEffort = 'none' | 'minimal' | 'low' | 'medium' | 'high' | 'xhigh' | 'max' | null;
336-/**
337- * JSON object response format. An older method of generating JSON responses. Using
```

</details>

### 🤖 Claude

Writing the extraction plumbing now (prompt loader, image prep, extraction call), with the eval scorer test-first.

<details><summary>🔧 Bash: Check test style and level1/csv exports</summary>

```
{
  "command": "sed -n 1,40p lib/openai.test.ts; sed -n 1,30p lib/level1.ts; grep -n \"export\" lib/level1.ts lib/csv.ts; cat lib/fixtures/raw-kesc-0008.ts | sed -n 80,140p",
  "description": "Check test style and level1/csv exports"
}
```

</details>

<details><summary>Result</summary>

```
import OpenAI, {
  APIConnectionError,
  APIConnectionTimeoutError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
} from "openai";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { getApiKey, getModel } from "./config";
import { callStructured, ModelError, toModelError } from "./openai";

const headers = new Headers();

describe("config", () => {
  it("throws a clear error when the API key is missing", () => {
    expect(() => getApiKey({})).toThrow(/OPENAI_API_KEY is not set/);
    expect(() => getApiKey({ OPENAI_API_KEY: "  " })).toThrow(/OPENAI_API_KEY/);
  });

  it("reads model names from env, with record-003 defaults", () => {
    expect(getModel("extract", {})).toBe("gpt-6.2-sol");
    expect(getModel("verify", {})).toBe("gpt-6.2-astra");
    expect(getModel("answer", {})).toBe("gpt-5.4-mini");
    expect(getModel("extract", { EXTRACT_MODEL: "x-model" })).toBe("x-model");
  });
});

describe("toModelError", () => {
  it.each([
    [new AuthenticationError(401, undefined, "bad key", headers), "auth"],
    [new NotFoundError(404, undefined, "no model", headers), "model_not_found"],
    [new RateLimitError(429, undefined, "slow down", headers), "rate_limit"],
    [new APIConnectionTimeoutError(), "timeout"],
    [new APIConnectionError({ message: "reset" }), "connection"],
    [new Error("boom"), "unknown"],
  ])("maps %s to %s", (err, kind) => {
    const mapped = toModelError(err, "m1");
    expect(mapped).toBeInstanceOf(ModelError);
    expect(mapped.kind).toBe(kind);
/**
 * Normalised `Bill` → the exact Level 1 object (guide §5.1, record 005).
 */
import { Level1, type Bill } from "./schema";

/** Readings only make sense for a single register with no meter change (record 005). */
function hasSingleReading(bill: Bill): boolean {
  return bill.registers.length <= 1 && !bill.meter_change.detected;
}

export function projectLevel1(bill: Bill): Level1 {
  const single = hasSingleReading(bill);
  const late = bill.late_payable_amounts.map((l) => l.amount);

  // Built in the guide's key order; Level1.parse checks every field and type.
  return Level1.parse({
    provider: bill.provider,
    tariff: bill.tariff,
    sanctioned_load_kw: bill.sanctioned_load_kw,
    bill_month: bill.bill_month,
    reading_date: bill.reading_date,
    issue_date: bill.issue_date,
    due_date: bill.due_date,
    previous_reading: single ? bill.previous_reading : null,
    current_reading: single ? bill.current_reading : null,
    
… [1679 more characters truncated]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/eval.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/eval.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { compareValue, scoreBill, summarise, type Golden } from \"./eval\";\nimport { level1Kesc0008 } from \"./fixtures/raw-kesc-0008\";\nimport type { Level1 } from \"./schema\";\n\nconst actual = (patch: Partial<Level1> = {}): Level1 => ({ ...(level1Kesc0008 as Level1), ...patch });\nconst golden = (patch: Partial<Golden> = {}): Golden => ({\n  bill_id: \"KESC_0008\",\n  image: \"context/train/bills/KESC_0008.png\",\n  level1: level1Kesc0008 as Level1,\n  ...patch,\n});\n\ndescribe(\"compareValue\", () => {\n  it(\"matches numbers exactly, allowing only float noise\", () => {\n    expect(compareValue(3430.24, 3430.24)).toBe(true);\n    expect(compareValue(3430.24, 3430.2400000001)).toBe(true);\n    expect(compareValue(3430.24, 3430)).toBe(false);\n    expect(compareValue(0, null)).toBe(false);\n  });\n\n  it(\"treats null as a value: a correct null matches\", () => {\n    expect(compareValue(null, null)).toBe(true);\n    expect(compareValue(null, 5)).toBe(false);\n  });\n\n  it(\"matches strings exactly\", () => {\n    expect(compareValue(\"A1-R\", \"A1-R\")).toBe(true);\n    expect(compareValue(\"A-1a(01)\", \"A-1A(01)\")).toBe(false);\n  });\n\n  it(\"matches line-item lists as multisets of (type, amount), ignoring order\", () => {\n    const a = [\n      { type: \"energy\", amount: 1 },\n      { type: \"energy\", amount: 2 },\n    ];\n    expect(compareValue(a, [...a].reverse())).toBe(true);\n    expect(compareValue(a, [a[0]])).toBe(false);\n    expect(compareValue(a, [a[0], a[0]])).toBe(false);\n    expect(compareValue([], [])).toBe(true);\n  });\n});\n\ndescribe(\"scoreBill\", () => {\n  it(\"scores a perfect extraction as all correct\", () => {\n    const s = scoreBill(golden(), actual());\n    expect(s.total).toBe(18);\n    expect(s.correct).toBe(18);\n    expect(s.mismatches).toEqual([]);\n  });\n\n  it(\"lists each mismatched field with expected and actual values\", () => {\n    const s = scoreBill(golden(), actual({ payable_after_due_date: 3574, arrears: null }));\n    expect(s.correct).toBe(16);\n    expect(s.mismatches.map((m) => m.field).sort()).toEqual([\"arrears\", \"payable_after_due_date\"]);\n    expect(s.mismatches.find((m) => m.field === \"arrears\")).toMatchObject({ expected: -0.53, actual: null });\n  });\n\n  it(\"explains list mismatches as missing and extra items\", () => {\n    const charges = level1Kesc0008.charges.filter((c) => c.type !== \"fpa\");\n    const s = scoreBill(golden(), actual({ charges: [...charges, { type: \"other\", amount: 125.27 }] }));\n    const m = s.mismatches.find((x) => x.field === \"charges\");\n    expect(m?.missing).toEqual([{ type: \"fpa\", amount: 125.27 }]);\n    expect(m?.extra).toEqual([{ type: \"other\", amount: 125.27 }]);\n  });\n\n  it(\"scores only the fields a partial golden file labels\", () => {\n    const partial = { provider: \"KE\", units_consumed: 151 } as Partial<Level1>;\n    const s = scoreBill(golden({ level1: partial }), actual({ tariff: \"wrong\" }));\n    expect(s.total).toBe(2);\n    expect(s.correct).toBe(2);\n  });\n\n  it(\"scores history months, net-metering flag and FPA month when the golden labels them\", () => {\n    const s = scoreBill(\n      golden({\n        level1: {},\n        extra: {\n          net_metered: false,\n          fpa_month: \"2026-02\",\n          history: [\n            { month: \"2025-07\", units: 239 },\n            { month: \"2026-03\", billed_amount: 2577.31, payment: 2577 },\n          ],\n        },\n      }),\n      actual(),\n      {\n        net_metered: false,\n        fpa_month: \"2026-01\",\n        history: [\n          { month: \"2025-07\", units: 239, billed_amount: null, payment: null },\n          { month: \"2026-03\", units: 115, billed_amount: 2577.31, payment: 2500 },\n        ],\n      },\n    );\n    // net_metered ✓, fpa_month ✗, history 2025-07.units ✓, 2026-03.bil
… [1053 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/eval.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/eval.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/eval.ts",
  "content": "/**\n * Extraction eval scoring (record 006): compare an extraction with a golden file.\n * Pure functions; the CLI in scripts/eval.ts calls the model and saves results.\n */\nimport { LEVEL1_KEYS, type Bill, type Level1 } from \"./schema\";\n\nexport interface GoldenHistoryMonth {\n  month: string; // YYYY-MM\n  units?: number | null;\n  billed_amount?: number | null;\n  payment?: number | null;\n}\n\n/** Expected values for one bill. Only the keys present are scored (research samples are partial). */\nexport interface Golden {\n  bill_id: string;\n  /** Image path relative to the repository root. */\n  image: string;\n  notes?: string[];\n  level1: Partial<Level1>;\n  extra?: {\n    net_metered?: boolean;\n    fpa_month?: string | null;\n    history?: GoldenHistoryMonth[];\n  };\n}\n\n/** The internal values the eval scores beyond Level 1. */\nexport interface ActualExtra {\n  net_metered: boolean;\n  fpa_month: string | null;\n  history: Pick<Bill[\"history\"][number], \"month\" | \"units\" | \"billed_amount\" | \"payment\">[];\n}\n\nexport function actualExtra(bill: Bill): ActualExtra {\n  return {\n    net_metered: bill.net_metered,\n    fpa_month: bill.fpa.month,\n    history: bill.history.map(({ month, units, billed_amount, payment }) => ({ month, units, billed_amount, payment })),\n  };\n}\n\ntype Item = { type: string; amount: number };\n\nconst EPS = 1e-6;\nconst sameNumber = (a: number, b: number) => Math.abs(a - b) < EPS;\nconst itemKey = (i: Item) => `${i.type}:${i.amount}`;\n\n/** Items of `a` not matched one-to-one in `b`. */\nfunction unmatched(a: Item[], b: Item[]): Item[] {\n  const pool = [...b];\n  return a.filter((x) => {\n    const i = pool.findIndex((y) => y.type === x.type && sameNumber(y.amount, x.amount));\n    if (i < 0) return true;\n    pool.splice(i, 1);\n    return false;\n  });\n}\n\nexport function compareValue(expected: unknown, actual: unknown): boolean {\n  if (expected === null || actual === null || expected === undefined || actual === undefined) {\n    return (expected ?? null) === (actual ?? null);\n  }\n  if (typeof expected === \"number\" && typeof actual === \"number\") return sameNumber(expected, actual);\n  if (Array.isArray(expected) && Array.isArray(actual)) {\n    return (\n      expected.length === actual.length &&\n      unmatched(expected as Item[], actual as Item[]).length === 0\n    );\n  }\n  return expected === actual;\n}\n\nexport interface Mismatch {\n  field: string;\n  expected: unknown;\n  actual: unknown;\n  missing?: Item[];\n  extra?: Item[];\n}\n\nexport interface BillScore {\n  bill_id: string;\n  correct: number;\n  total: number;\n  /** Per-field outcome, so results can be aggregated by field. */\n  fields: Record<string, boolean>;\n  mismatches: Mismatch[];\n}\n\nexport function scoreBill(golden: Golden, actual: Level1, extra?: ActualExtra): BillScore {\n  const fields: Record<string, boolean> = {};\n  const mismatches: Mismatch[] = [];\n\n  const record = (field: string, expected: unknown, got: unknown) => {\n    const ok = compareValue(expected, got);\n    fields[field] = ok;\n    if (ok) return;\n    const m: Mismatch = { field, expected, actual: got ?? null };\n    if (Array.isArray(expected) && Array.isArray(got)) {\n      m.missing = unmatched(expected as Item[], got as Item[]);\n      m.extra = unmatched(got as Item[], expected as Item[]);\n    }\n    mismatches.push(m);\n  };\n\n  for (const key of LEVEL1_KEYS) {\n    if (key in golden.level1) record(key, golden.level1[key], actual[key]);\n  }\n\n  const g = golden.extra;\n  if (g && extra) {\n    if (g.net_metered !== undefined) record(\"extra.net_metered\", g.net_metered, extra.net_metered);\n    if (g.fpa_month !== undefined) record(\"extra.fpa_month\", g.fpa_month, extra.fpa_month);\n    for (const row of g.history ?? []) {\n      const got = extra.history.find((h) => h.month === row.month);\n      for (const col of [\"unit
… [1820 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/eval.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/lib/eval.test.ts</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/lib/eval.test.ts",
  "old_string": "    const charges = level1Kesc0008.charges.filter((c) => c.type !== \"fpa\");",
  "new_string": "    const charges = (level1Kesc0008 as Level1).charges.filter((c) => c.type !== \"fpa\");"
}
```

</details>

<details><summary>🔧 Bash: Run eval scorer tests and typecheck</summary>

```
{
  "command": "npx vitest run lib/eval.test.ts 2>&1 | tail -25 && npx tsc --noEmit 2>&1 | head",
  "description": "Run eval scorer tests and typecheck"
}
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/lib/eval.test.ts has been updated successfully. (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
RUN  v5.1.2 ~/code/app-challenge-01/source


 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  13:48:01
   Duration  173ms (import 59%, transform 33%, tests 5%, worker 2%)
```

</details>

<details><summary>🔧 Bash: Remove unused helper and typecheck</summary>

```
{
  "command": "sed -i '' '/^const itemKey = /d' lib/eval.ts && npx tsc --noEmit 2>&1 | head -5; echo tsc-done",
  "description": "Remove unused helper and typecheck"
}
```

</details>

<details><summary>Result</summary>

```
tsc-done
[This command modified 1 file you've previously read: lib/eval.ts. Call Read before editing.]
```

</details>

<details><summary>🔧 Bash: Add reasoning effort and usage to the OpenAI wrapper</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/openai.ts'; s=open(p).read()\ns=s.replace(\"\"\"  timeoutMs?: number;\n  client?: OpenAI;\n}\"\"\",\"\"\"  /** Reasoning effort for reasoning models; omitted means the model default. */\n  reasoningEffort?: \"none\" | \"minimal\" | \"low\" | \"medium\" | \"high\" | \"xhigh\";\n  timeoutMs?: number;\n  client?: OpenAI;\n}\n\nexport interface StructuredResult<T> {\n  output: T;\n  usage: { input_tokens: number; output_tokens: number } | null;\n}\"\"\")\ns=s.replace(\"\"\"/** Call the Responses API with a strict structured-output schema and return the parsed object. */\nexport async function callStructured<S extends z.ZodType>(\n  opts: StructuredCallOptions<S>,\n): Promise<z.infer<S>> {\"\"\",\"\"\"/** Call the Responses API with a strict structured-output schema and return the parsed object. */\nexport async function callStructured<S extends z.ZodType>(\n  opts: StructuredCallOptions<S>,\n): Promise<z.infer<S>> {\n  return (await callStructuredWithUsage(opts)).output;\n}\n\n/** As `callStructured`, also returning token usage (for eval cost reporting). */\nexport async function callStructuredWithUsage<S extends z.ZodType>(\n  opts: StructuredCallOptions<S>,\n): Promise<StructuredResult<z.infer<S>>> {\"\"\")\ns=s.replace(\"\"\"        input: opts.input,\n        text:\"\"\",\"\"\"        input: opts.input,\n        ...(opts.reasoningEffort ? { reasoning: { effort: opts.reasoningEffort } } : {}),\n        text:\"\"\")\ns=s.replace(\"\"\"  return response.output_parsed as z.infer<S>;\n}\"\"\",\"\"\"  const usage = response.usage\n    ? { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens }\n    : null;\n  return { output: response.output_parsed as z.infer<S>, usage };\n}\"\"\")\nopen(p,'w').write(s)\nEOF\ngrep -n \"output_parsed\\|usage\" lib/openai.test.ts | head",
  "description": "Add reasoning effort and usage to the OpenAI wrapper"
}
```

</details>

<details><summary>Result</summary>

```
62:    const client = fakeClient({ output: [], output_parsed: { total: 5 } });
69:      output_parsed: null,
75:    const client = fakeClient({ output: [], output_parsed: null });
```

</details>

### 🤖 Claude

Eval scorer done (11 tests pass); now adding the image prep and extraction call.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/prompts.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/prompts.ts",
  "content": "/**\n * Prompts live in versioned Markdown files under `prompts/` (they are part of the\n * submission trajectory). The first line of each file is `<!-- version: N -->`.\n */\nimport { readFileSync } from \"node:fs\";\nimport path from \"node:path\";\n\nexport interface Prompt {\n  name: string;\n  version: string;\n  text: string;\n}\n\nconst cache = new Map<string, Prompt>();\n\nexport function parsePrompt(name: string, raw: string): Prompt {\n  const m = /^<!--\\s*version:\\s*([\\w.-]+)\\s*-->\\s*\\n/.exec(raw);\n  if (!m) throw new Error(`Prompt \"${name}\" must start with <!-- version: N -->`);\n  return { name, version: m[1], text: raw.slice(m[0].length).trim() };\n}\n\n/** Load `prompts/<name>.md`, relative to the app root (the `source/` folder). */\nexport function loadPrompt(name: string, root = process.cwd()): Prompt {\n  const key = `${root}:${name}`;\n  let p = cache.get(key);\n  if (!p) {\n    p = parsePrompt(name, readFileSync(path.join(root, \"prompts\", `${name}.md`), \"utf8\"));\n    cache.set(key, p);\n  }\n  return p;\n}\n"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/image.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/image.ts",
  "content": "/**\n * Image preparation before a model read.\n * First read: honour EXIF rotation, flatten transparency, cap the size, re-encode.\n * Values are never altered; only the picture is prepared.\n */\nimport sharp from \"sharp\";\n\nexport interface PreparedImage {\n  dataUrl: string;\n  width: number;\n  height: number;\n  bytes: number;\n}\n\nexport class ImageError extends Error {\n  constructor(message: string, options?: { cause?: unknown }) {\n    super(message, options);\n    this.name = \"ImageError\";\n  }\n}\n\nexport interface PrepareOptions {\n  /** Longest side after resizing (never enlarges unless `minSide` asks for it). */\n  maxSide?: number;\n  /** Upscale so the shortest side is at least this many pixels (small phone photos). */\n  minSide?: number;\n}\n\nexport async function prepareImage(input: Buffer, opts: PrepareOptions = {}): Promise<PreparedImage> {\n  const { maxSide = 2400, minSide = 0 } = opts;\n  let meta;\n  try {\n    meta = await sharp(input).metadata();\n  } catch (err) {\n    throw new ImageError(\"The file isn't a readable image. Upload a PNG or JPEG photo or scan of the bill.\", { cause: err });\n  }\n  if (!meta.width || !meta.height) throw new ImageError(\"The image has no size information.\");\n\n  // EXIF orientation 5–8 swaps width and height.\n  const swap = (meta.orientation ?? 1) >= 5;\n  const w = swap ? meta.height : meta.width;\n  const h = swap ? meta.width : meta.height;\n  let scale = Math.min(1, maxSide / Math.max(w, h));\n  if (minSide && Math.min(w, h) * scale < minSide) scale = Math.min(minSide / Math.min(w, h), maxSide / Math.max(w, h));\n\n  const out = await sharp(input)\n    .rotate()\n    .flatten({ background: \"#ffffff\" })\n    .resize(Math.round(w * scale), Math.round(h * scale), { kernel: scale > 1 ? \"lanczos3\" : \"lanczos3\" })\n    .jpeg({ quality: 92 })\n    .toBuffer({ resolveWithObject: true });\n\n  return {\n    dataUrl: `data:image/jpeg;base64,${out.data.toString(\"base64\")}`,\n    width: out.info.width,\n    height: out.info.height,\n    bytes: out.data.length,\n  };\n}\n"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/prompts.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/image.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Bash: Simplify resize kernel option</summary>

```
{
  "command": "sed -i '' 's/, { kernel: scale > 1 ? \"lanczos3\" : \"lanczos3\" })/, { kernel: \"lanczos3\" })/' lib/image.ts && grep -n kernel lib/image.ts",
  "description": "Simplify resize kernel option"
}
```

</details>

<details><summary>Result</summary>

```
49:    .resize(Math.round(w * scale), Math.round(h * scale), { kernel: "lanczos3" })
[This command modified 1 file you've previously read: lib/image.ts. Call Read before editing.]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/extract.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/extract.ts",
  "content": "/**\n * First read of a bill (record 001, step 1): image → strict structured output →\n * normalised `Bill` → Level 1 object. Verification (record 004) builds on this in M4.\n */\nimport { normaliseExtraction } from \"./bill\";\nimport { getModel } from \"./config\";\nimport { prepareImage, type PrepareOptions } from \"./image\";\nimport { projectLevel1 } from \"./level1\";\nimport { callStructuredWithUsage, type StructuredCallOptions } from \"./openai\";\nimport { loadPrompt } from \"./prompts\";\nimport { RawExtraction, type Bill, type Level1, type Provider } from \"./schema\";\n\nexport type ImageDetail = \"high\" | \"original\" | \"auto\";\n\nexport interface ExtractOptions {\n  model?: string;\n  /** Image detail sent to the model. `original` keeps full resolution. */\n  detail?: ImageDetail;\n  reasoningEffort?: StructuredCallOptions<typeof RawExtraction>[\"reasoningEffort\"];\n  /** Provider known from the file name (`KESC_…` → KE); passed as a hint only. */\n  providerHint?: Provider | null;\n  image?: PrepareOptions;\n  promptName?: string;\n}\n\nexport interface Extraction {\n  raw: RawExtraction;\n  bill: Bill;\n  level1: Level1;\n  meta: {\n    model: string;\n    prompt: string;\n    promptVersion: string;\n    detail: ImageDetail;\n    reasoningEffort: string | null;\n    ms: number;\n    usage: { input_tokens: number; output_tokens: number } | null;\n    image: { width: number; height: number };\n  };\n}\n\n/** `KESC_0008.png` → KE; anything else unrecognised → null. */\nexport function providerFromFileName(name: string): Provider | null {\n  const m = /^(KESC|KE|LESCO|IESCO)[_\\-\\s]/i.exec(name.split(/[\\\\/]/).pop() ?? \"\");\n  if (!m) return null;\n  const p = m[1].toUpperCase();\n  return p === \"KESC\" ? \"KE\" : (p as Provider);\n}\n\nexport async function extractBill(image: Buffer, opts: ExtractOptions = {}): Promise<Extraction> {\n  const model = opts.model ?? getModel(\"extract\");\n  const detail = opts.detail ?? \"high\";\n  const prompt = loadPrompt(opts.promptName ?? \"extract\");\n  const prepared = await prepareImage(image, opts.image);\n\n  const hint = opts.providerHint\n    ? `The file name indicates provider ${opts.providerHint}; confirm from the bill itself.`\n    : \"The provider is not known in advance; identify it from the bill.\";\n\n  const started = Date.now();\n  const { output: raw, usage } = await callStructuredWithUsage({\n    model,\n    schema: RawExtraction,\n    schemaName: \"bill_extraction\",\n    instructions: prompt.text,\n    reasoningEffort: opts.reasoningEffort,\n    input: [\n      {\n        role: \"user\",\n        content: [\n          { type: \"input_text\", text: `Extract this electricity bill. ${hint}` },\n          { type: \"input_image\", image_url: prepared.dataUrl, detail },\n        ],\n      },\n    ],\n  });\n\n  const bill = normaliseExtraction(raw);\n  return {\n    raw,\n    bill,\n    level1: projectLevel1(bill),\n    meta: {\n      model,\n      prompt: prompt.name,\n      promptVersion: prompt.version,\n      detail,\n      reasoningEffort: opts.reasoningEffort ?? null,\n      ms: Date.now() - started,\n      usage,\n      image: { width: prepared.width, height: prepared.height },\n    },\n  };\n}\n"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/extract.ts (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Before writing the prompt, one interpretation choice affects 5 of the 10 test bills (all 3 IESCO + 2 LESCO use the same "Bill Charges Breakdown" layout), so I'd like your call.

<details><summary>🔧 AskUserQuestion</summary>

```
{
  "questions": [
    {
      "question": "IESCO and new-style LESCO bills (5 of 10 test bills) print a 'Bill Charges Breakdown' with no itemised charge lines: left column Total Electricity Charges, Subsidies, Net Electricity Charges, Taxes (one combined figure), Current Bill. The right column holds Arrears, Installment, Adjustments, W.E Credit, Lock Open Credit and Total FPA. Grand Total = Current Bill + Total FPA + arrears. How should charges and total_charges be filled? (In all options, taxes is [] with the combined Taxes figure in total_taxes, current_bill is Current Bill, and payable_within_due_date is Grand Total.)",
      "header": "AMI charges",
      "multiSelect": false,
      "options": [
        {
          "label": "Left column only (Recommended)",
          "description": "charges = energy (Total Electricity Charges) and subsidy (negative). total_charges = Net Electricity Charges. The lines add up to the subtotal, and subtotal + taxes = current bill. FPA stays out of charges because it sits in the right-hand column, outside the current bill. It is still kept internally for Level 2.",
          "preview": "charges: [\n  {energy: 2636},\n  {subsidy: -1393}\n]\ntotal_charges: 1243   (Net Electricity Charges)\ntaxes: []\ntotal_taxes: 234\ncurrent_bill: 1477\npayable_within: 1649  (Grand Total)"
        },
        {
          "label": "Left column + FPA",
          "description": "As above, but Total FPA is added as an fpa charge, since it is a charge on the bill. total_charges is still Net Electricity Charges, so the lines no longer add up to it.",
          "preview": "charges: [\n  {energy: 2636},\n  {subsidy: -1393},\n  {fpa: 172}\n]\ntotal_charges: 1243\ntaxes: []\ntotal_taxes: 234\ncurrent_bill: 1477"
        },
        {
          "label": "Total = 'Total Electricity Charges'",
          "description": "total_charges is the line literally labelled 'Total Electricity Charges', before the subsidy. charges = energy + subsidy.",
          "preview": "charges: [\n  {energy: 2636},\n  {subsidy: -1393}\n]\ntotal_charges: 2636\ntaxes: []\ntotal_taxes: 234\ncurrent_bill: 1477"
        }
      ]
    }
  ]
}
```

</details>

<a id="h7"></a>

### 🧑 User (answer to Claude's question)

Your questions have been answered: "IESCO and new-style LESCO bills (5 of 10 test bills) print a 'Bill Charges Breakdown' with no itemised charge lines: left column Total Electricity Charges, Subsidies, Net Electricity Charges, Taxes (one combined figure), Current Bill. The right column holds Arrears, Installment, Adjustments, W.E Credit, Lock Open Credit and Total FPA. Grand Total = Current Bill + Total FPA + arrears. How should charges and total_charges be filled? (In all options, taxes is [] with the combined Taxes figure in total_taxes, current_bill is Current Bill, and payable_within_due_date is Grand Total.)"="Left column only (Recommended)" selected preview:
charges: [
  {energy: 2636},
  {subsidy: -1393}
]
total_charges: 1243   (Net Electricity Charges)
taxes: []
total_taxes: 234
current_bill: 1477
payable_within: 1649  (Grand Total). You can now continue with these answers in mind.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/prompts/extract.md</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/prompts/extract.md",
  "content": "<!-- version: 1 -->\nYou read Pakistani electricity bills (K-Electric, LESCO, IESCO) from a photo or scan and copy their values into the JSON schema you are given. The result is scored field by field against the bill: a wrong value costs more than an honest `null`.\n\n# Core rules\n\n1. **Copy, don't compute.** Copy every value as the text printed on the bill, character for character: keep commas, decimals, `Rs.`, minus signs, `CR` suffixes and slashes exactly as printed (`\"Rs. 19,964\"`, `\"38209CR\"`, `\"-0.41\"`, `\"21st Apr 2026\"`). Code converts the text later. Never add, subtract, round, re-format or correct a value, and never fill a field by calculating it from other fields.\n2. **`null` when not printed.** Use `null` for any value that is not printed, is blank, is covered by a grey or black box, is cut off, or that you can't read with certainty. Don't guess, don't infer a hidden digit, and don't copy a value from a different field or a different part of the bill to fill a gap. A field that is printed as `0` is `\"0\"`, not `null`.\n3. **Printed text only.** Ignore handwriting, pen marks, circles, stamps and any numbers written by hand on the bill. Ignore the meter photo and its overlay text.\n4. **The section decides.** A line goes in `charges` or `taxes` according to the printed section it sits in, not its name.\n5. **No personal identifiers.** Never copy names, addresses, CNIC, account, contract, reference, consumer, invoice or meter numbers into any field, including labels.\n6. **English.** Labels are written in English. Where a label is only in Urdu, translate it.\n\n# Fields\n\n- `provider`: `KE` (K-Electric), `LESCO` or `IESCO`, from the logo and company name.\n- `tariff`: the tariff code exactly as printed, same case and punctuation (`A1-R`, `A-1a(01)`, `A-1A(01)`, `A-2a(04)`). Not the tariff category (`Domestic`) or customer type.\n- `sanctioned_load_kw`: labelled Sanc Load, S.Load, San Load or SAN LOAD. Not Conn Load or MDI.\n- `bill_month`: as printed (`Sep-26`, `SEP 26`, `JUL 2026`, `Apr-2026`).\n- `reading_date`, `issue_date`, `due_date`: as printed. The due date is the last date to pay without a late surcharge.\n- `previous_reading`, `current_reading`: the printed previous and present meter readings **when the bill prints exactly one reading row**. If there are several register rows (off-peak/peak, import/export) or a meter change, still copy them to `registers` but set these two fields to the values of the first row; code decides what to keep.\n- `units_consumed`: the units billed this month as printed: KE \"Current Month … units\"; IESCO/LESCO \"UNITS\" in Meter Info or \"UNITS CONSUMED\". If the only units figures are per-register rows and no single total is printed, use `null`. Never add rows together.\n- `charges`, `total_charges`, `taxes`, `total_taxes`: see \"Layouts\" below. One entry per printed line, in printed order. Copy the amount with its sign. Include lines printed as `0` or blank too (code drops them). If the same kind of line appears twice (for example two \"Uniform Quarterly Adjustment\" lines), list both.\n- `current_bill`: the printed amount for this month's bill.\n- `arrears`: previous dues carried forward, with the printed sign. If the arrears cell also prints an age (`39411 / 2`), copy only the amount (`39411`). `null` if blank.\n- `payable_within_due_date`: the amount payable by the due date.\n- `late_payable_amounts`: every printed amount payable after the due date (there are often two: \"Till/Upto <date>\" and \"After <date>\"), with its label. If the bill says the amount is not to be paid, or prints none, return `[]`.\n- `late_payment_surcharges`: the surcharge amounts themselves (L.P Surcharge, Late Payment Surcharge 5%/10%), not the totals.\n- `fpa`: the fuel adjustment charged on this bill (`amount`) and the month it relates to (`month`), as printed: KE \"FCA :Feb-26\"; IESCO/LESCO \"Total FP
… [7267 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/prompts/extract.md (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Now the eval command.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/scripts/eval.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/scripts/eval.ts",
  "content": "/**\n * Extraction eval (record 006): run the first read on every golden bill and score it.\n *\n *   npm run eval                                   # all golden bills, default model\n *   npm run eval -- --bills KESC_0008,LESCO_0006   # a subset\n *   npm run eval -- --model gpt-6.2-astra --detail original --effort low\n *   npm run eval -- --rescore .cache/eval/<run>    # re-score saved extractions, no API calls\n *\n * Golden files: evals/golden/*.json (training bills) and, if present,\n * ../context/research/golden/*.json (research samples, kept out of git).\n * Summary saved to evals/results/<run>.json; raw extractions to .cache/eval/<run>/.\n */\nimport { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from \"node:fs\";\nimport path from \"node:path\";\nimport { parseArgs } from \"node:util\";\nimport { getModel } from \"../lib/config\";\nimport { extractBill, providerFromFileName, type Extraction, type ImageDetail } from \"../lib/extract\";\nimport { actualExtra, pct, scoreBill, summarise, type BillScore, type Golden } from \"../lib/eval\";\n\nconst APP_ROOT = path.resolve(import.meta.dirname, \"..\");\nconst REPO_ROOT = path.resolve(APP_ROOT, \"..\");\nconst GOLDEN_DIRS = [path.join(APP_ROOT, \"evals/golden\"), path.join(REPO_ROOT, \"context/research/golden\")];\n\nconst { values: args } = parseArgs({\n  options: {\n    bills: { type: \"string\" },\n    model: { type: \"string\" },\n    detail: { type: \"string\", default: \"high\" },\n    effort: { type: \"string\" },\n    concurrency: { type: \"string\", default: \"4\" },\n    label: { type: \"string\" },\n    rescore: { type: \"string\" },\n  },\n});\n\nif (existsSync(path.join(APP_ROOT, \".env\"))) process.loadEnvFile(path.join(APP_ROOT, \".env\"));\n\nfunction loadGoldens(): Golden[] {\n  const wanted = args.bills?.split(\",\").map((s) => s.trim());\n  const all = GOLDEN_DIRS.filter(existsSync).flatMap((dir) =>\n    readdirSync(dir)\n      .filter((f) => f.endsWith(\".json\"))\n      .map((f) => JSON.parse(readFileSync(path.join(dir, f), \"utf8\")) as Golden),\n  );\n  return wanted ? all.filter((g) => wanted.includes(g.bill_id)) : all;\n}\n\nasync function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {\n  const out: R[] = new Array(items.length);\n  let next = 0;\n  await Promise.all(\n    Array.from({ length: Math.min(n, items.length) }, async () => {\n      while (next < items.length) {\n        const i = next++;\n        out[i] = await fn(items[i]);\n      }\n    }),\n  );\n  return out;\n}\n\nasync function main() {\n  const goldens = loadGoldens();\n  if (!goldens.length) throw new Error(\"No golden files found.\");\n\n  const model = args.model ?? getModel(\"extract\");\n  const detail = args.detail as ImageDetail;\n  const effort = args.effort as Extraction[\"meta\"][\"reasoningEffort\"] & undefined;\n  const run =\n    args.rescore ? path.basename(args.rescore) :\n    [new Date().toISOString().slice(0, 16).replace(/[:T]/g, \"-\"), model, detail, effort, args.label]\n      .filter(Boolean)\n      .join(\"_\");\n  const cacheDir = args.rescore ? path.resolve(args.rescore) : path.join(APP_ROOT, \".cache/eval\", run);\n  mkdirSync(cacheDir, { recursive: true });\n\n  console.log(`Run ${run}: ${goldens.length} bills${args.rescore ? \" (re-scoring saved extractions)\" : \"\"}\\n`);\n\n  const results = await pool(goldens, Number(args.concurrency), async (g) => {\n    const cached = path.join(cacheDir, `${g.bill_id}.json`);\n    let ex: Extraction;\n    if (args.rescore) {\n      ex = JSON.parse(readFileSync(cached, \"utf8\"));\n    } else {\n      try {\n        ex = await extractBill(readFileSync(path.join(REPO_ROOT, g.image)), {\n          model,\n          detail,\n          reasoningEffort: effort,\n          providerHint: providerFromFileName(g.image),\n        });\n      } catch (err) {\n        console.log(`  ${g.bill_id}: ERROR
… [2610 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/scripts/eval.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Bash: Wire eval script, ignore cache, copy env, typecheck and test</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/eval.ts'; s=open(p).read()\ns=s.replace('import { extractBill, providerFromFileName, type Extraction, type ImageDetail } from \"../lib/extract\";','import { extractBill, providerFromFileName, type Extraction, type ExtractOptions, type ImageDetail } from \"../lib/extract\";')\ns=s.replace('const effort = args.effort as Extraction[\"meta\"][\"reasoningEffort\"] & undefined;','const effort = args.effort as ExtractOptions[\"reasoningEffort\"];')\nopen(p,'w').write(s)\nimport json\np='package.json'; d=json.load(open(p)); d['scripts']['eval']='tsx scripts/eval.ts'; open(p,'w').write(json.dumps(d,indent=2)+\"\\n\")\nEOF\nprintf '\\n# Local caches (model outputs)\\n.cache/\\n' >> ../.gitignore\ncp -n ../.env .env && git -C .. check-ignore -v source/.env source/.cache/x\nnpx tsc --noEmit && npx vitest run 2>&1 | tail -4",
  "description": "Wire eval script, ignore cache, copy env, typecheck and test"
}
```

</details>

<details><summary>Result</summary>

```
source/.gitignore:34:.env*	source/.env
.gitignore:11:.cache/	source/.cache/x
      Tests  135 passed (135)
   Start at  13:51:55
   Duration  256ms (import 66%, transform 19%, tests 12%, worker 3%)
```

</details>

### 🤖 Claude

Pipeline compiles and all 135 tests pass. Next I'm drafting golden files, starting with KESC_0008 (the guide's example) so I can smoke-test the live call.

<details><summary>🔧 Bash: Create KESC_0008 golden and run first live eval</summary>

```
{
  "command": "mkdir -p evals/golden && cat > /private/tmp/claude-502/s/[number]/scratchpad/mk8.ts <<'EOF'\nimport { writeFileSync } from \"node:fs\";\nimport { level1Kesc0008 } from \"~/code/app-challenge-01/source/lib/fixtures/raw-kesc-0008\";\nconst units: [string, number][] = [[\"2025-04\",141],[\"2025-05\",138],[\"2025-06\",197],[\"2025-07\",239],[\"2025-08\",203],[\"2025-09\",176],[\"2025-10\",173],[\"2025-11\",187],[\"2025-12\",124],[\"2026-01\",96],[\"2026-02\",88],[\"2026-03\",115],[\"2026-04\",151]];\nconst billing: Record<string, [number, number]> = {\"2026-03\":[2577.31,2577],\"2026-02\":[2782.51,2783],\"2026-01\":[2780.55,2780]};\nconst golden = {\n  bill_id: \"KESC_0008\",\n  image: \"context/train/bills/KESC_0008.png\",\n  notes: [\"Level 1 values from the participant guide's worked example (§5.5, §6.2) plus the bill image.\"],\n  level1: level1Kesc0008,\n  extra: {\n    net_metered: false,\n    fpa_month: \"2026-02\",\n    history: units.map(([month, u]) => ({ month, units: u, ...(billing[month] ? { billed_amount: billing[month][0], payment: billing[month][1] } : {}) })),\n  },\n};\nwriteFileSync(\"~/code/app-challenge-01/source/evals/golden/KESC_0008.json\", JSON.stringify(golden, null, 2) + \"\\n\");\nEOF\nnpx tsx /private/tmp/claude-502/s/[number]/scratchpad/mk8.ts && npm run eval -- --bills KESC_0008 2>&1 | tail -20",
  "description": "Create KESC_0008 golden and run first live eval",
  "timeout": 300000
}
```

</details>

<details><summary>Result</summary>

```
> utility-bill-decoder@0.1.0 eval
> tsx scripts/eval.ts --bills KESC_0008

Run 2026-12-05-08-52_gpt-6.2-sol_high: 1 bills

  KESC_0008                      39/39  21s

Level 1 fields: 18/18 (100.0%)
All scored values (incl. history): 39/39 (100.0%)
Failed calls: 0

By field (below 100%):

Mismatches:

Saved evals/results/2026-12-05-08-52_gpt-6.2-sol_high.json (tokens in 7300, out 1288; avg 21.2s/bill)
```

</details>

### 🤖 Claude

Live call works: KESC_0008 scores 39/39 (all 18 Level 1 fields plus history). Now drafting the other golden files from full-resolution crops.

<details><summary>🔧 Bash: Create crop helper and crop KESC_0004 regions</summary>

```
{
  "command": "cat > /private/tmp/claude-502/s/[number]/scratchpad/crop.mjs <<'EOF'\n// usage: node crop.mjs <img> <out> <left frac> <top frac> <width frac> <height frac> [scale]\nimport sharp from \"~/code/app-challenge-01/source/node_modules/sharp/lib/index.js\";\nconst [img, out, l, t, w, h, s = \"1\"] = process.argv.slice(2);\nconst m = await sharp(img).metadata();\nconst box = { left: Math.round(m.width * l), top: Math.round(m.height * t), width: Math.round(m.width * w), height: Math.round(m.height * h) };\nawait sharp(img).extract(box).resize(Math.round(box.width * s)).jpeg({ quality: 90 }).toFile(out);\nEOF\nC=/private/tmp/claude-502/s/[number]/scratchpad; B=../context/train/bills\nnode $C/crop.mjs $B/KESC_0004.png $C/k4_calc.jpg 0.52 0.33 0.47 0.25 1 && node $C/crop.mjs $B/KESC_0004.png $C/k4_top.jpg 0 0 1 0.42 0.7 && node $C/crop.mjs $B/KESC_0004.png $C/k4_hist.jpg 0 0.42 0.52 0.22 1 && echo ok",
  "description": "Create crop helper and crop KESC_0004 regions"
}
```

</details>

<details><summary>Result</summary>

```
Exit code 1
node:internal/modules/esm/resolve:271
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module '~/code/app-challenge-01/source/node_modules/sharp/lib/index.js' imported from /private/tmp/claude-502/s/[number]/scratchpad/crop.mjs
    at finalizeResolution (node:internal/modules/esm/resolve:271:11)
    at moduleResolve (node:internal/modules/esm/resolve:861:10)
    at defaultResolve (node:internal/modules/esm/resolve:988:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:697:20)
    at #resolveAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:714:38)
    at ModuleLoader.resolveSync (node:internal/modules/esm/loader:746:52)
    at #resolve (node:internal/modules/esm/loader:679:17)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:599:35)
    at ModuleJob.syncLink (node:internal/modules/esm/module_job:162:33)
    at ModuleJob.link (node:internal/modules/esm/module_job:252:17) {
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file://~/code/app-challenge-01/source/node_modules/sharp/lib/index.js'
}

Node.js v24.15.0
```

</details>

<details><summary>🔧 Bash: Fix sharp import and crop KESC_0004</summary>

```
{
  "command": "C=/private/tmp/claude-502/s/[number]/scratchpad; sed -i '' 's#^import sharp from .*#import { createRequire } from \"node:module\"; const sharp = createRequire(\"~/code/app-challenge-01/source/package.json\")(\"sharp\");#' $C/crop.mjs; B=../context/train/bills\nnode $C/crop.mjs $B/KESC_0004.png $C/k4_calc.jpg 0.52 0.33 0.47 0.25 1 && node $C/crop.mjs $B/KESC_0004.png $C/k4_top.jpg 0 0 1 0.42 0.7 && node $C/crop.mjs $B/KESC_0004.png $C/k4_hist.jpg 0 0.42 0.52 0.22 1 && echo ok",
  "description": "Fix sharp import and crop KESC_0004"
}
```

</details>

<details><summary>Result</summary>

```
ok
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/k4_calc.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/k4_calc.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/k4_top.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/k4_top.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/k4_hist.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/k4_hist.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Bash: Crop IESCO_0004 regions</summary>

```
{
  "command": "C=/private/tmp/claude-502/s/[number]/scratchpad; B=../context/train/bills\nnode $C/crop.mjs $B/IESCO_0004.jpg $C/i4_top.jpg 0 0.08 1 0.45 1.6 && node $C/crop.mjs $B/IESCO_0004.jpg $C/i4_hist.jpg 0 0.6 0.7 0.17 2 && echo ok",
  "description": "Crop IESCO_0004 regions"
}
```

</details>

<details><summary>Result</summary>

```
ok
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/i4_top.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/i4_top.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/i4_hist.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/i4_hist.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Bash: Crop LESCO_0005 and LESCO_0006 regions</summary>

```
{
  "command": "C=/private/tmp/claude-502/s/[number]/scratchpad; B=../context/train/bills\nnode $C/crop.mjs $B/LESCO_0005.png $C/l5_top.jpg 0 0.15 1 0.55 1.3 && node $C/crop.mjs $B/LESCO_0005.png $C/l5_hist.jpg 0.03 0.8 0.68 0.17 1.8 && node $C/crop.mjs $B/LESCO_0006.png $C/l6_top.jpg 0 0.12 1 0.6 1.8 && node $C/crop.mjs $B/LESCO_0006.png $C/l6_hist.jpg 0.02 0.81 0.74 0.17 2.2 && echo ok",
  "description": "Crop LESCO_0005 and LESCO_0006 regions"
}
```

</details>

<details><summary>Result</summary>

```
ok
```

</details>

### 🤖 Claude

KESC_0004 and IESCO_0004 drafted; reading the two LESCO training bills now.

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/l5_top.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/l5_top.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/l5_hist.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/l5_hist.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/l6_top.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/l6_top.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/l6_hist.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/l6_hist.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Bash: Get research sample sizes and downscale copies</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && C=/private/tmp/claude-502/s/[number]/scratchpad; for f in context/research/*.png; do sips -g pixelWidth -g pixelHeight $f | tail -2 | tr '\\n' ' '; echo; n=$(basename $f .png); sips -Z 1400 -s format jpeg $f --out $C/survey/$n.jpg >/dev/null; done",
  "description": "Get research sample sizes and downscale copies"
}
```

</details>

<details><summary>Result</summary>

```
pixelWidth: 1080   pixelHeight: 1564 
  pixelWidth: 1080   pixelHeight: 1325 
  pixelWidth: 1622   pixelHeight: 1146
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_netmeter_sample_2025-05.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/IESCO_netmeter_sample_2025-05.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_netmeter_sample_2024-07.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_netmeter_sample_2024-07.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_netmeter_sample_2026-07.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/survey/LESCO_netmeter_sample_2026-07.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

### 🤖 Claude

All 8 bills read. Writing the golden files now: training bills go in `source/evals/golden/`, research samples in the git-ignored `context/research/golden/`.

<details><summary>🔧 Bash: Write golden files for training bills and research samples</summary>

```
{
  "command": "mkdir -p context/research/golden && cat > /private/tmp/claude-502/s/[number]/scratchpad/mkgold.py <<'EOF'\nimport json, os\ndef hist(rows, cols=(\"units\",\"billed_amount\",\"payment\")):\n    out=[]\n    for r in rows:\n        d={\"month\":r[0]}\n        for c,v in zip(cols,r[1:]):\n            if v != \"skip\": d[c]=v\n        out.append(d)\n    return out\ndef write(path, g):\n    os.makedirs(os.path.dirname(path), exist_ok=True)\n    open(path,\"w\").write(json.dumps(g, indent=2)+\"\\n\")\n\nT=\"source/evals/golden/\"; R=\"context/research/golden/\"\n\nwrite(T+\"KESC_0004.json\", {\n \"bill_id\":\"KESC_0004\",\"image\":\"context/train/bills/KESC_0004.png\",\n \"notes\":[\"Net-metered (customer type NM), 4 register rows: readings null (record 005).\",\n          \"No 'Amount Payable within Due Date' line; Amount Due box prints Rs. 0, late amounts Rs.0.\",\n          \"Net Metering Benefit is printed after the current bill, so it is not a charge.\"],\n \"level1\":{\"provider\":\"KE\",\"tariff\":\"A1-R\",\"sanctioned_load_kw\":10,\"bill_month\":\"2026-06\",\"reading_date\":\"2026-06-25\",\n  \"issue_date\":\"2026-06-29\",\"due_date\":\"2026-07-13\",\"previous_reading\":None,\"current_reading\":None,\"units_consumed\":901,\n  \"charges\":[{\"type\":\"fixed\",\"amount\":3375},{\"type\":\"energy\",\"amount\":26257.99},{\"type\":\"energy\",\"amount\":6582.43},\n             {\"type\":\"quarterly_adjustment\",\"amount\":-1442.74},{\"type\":\"quarterly_adjustment\",\"amount\":61.10},\n             {\"type\":\"fpa\",\"amount\":354.19},{\"type\":\"surcharge\",\"amount\":2910.04}],\n  \"total_charges\":38098.01,\n  \"taxes\":[{\"type\":\"electricity_duty\",\"amount\":520.85},{\"type\":\"gst\",\"amount\":6951.39}],\n  \"total_taxes\":7472.24,\"current_bill\":45570.25,\"arrears\":-91877.02,\"payable_within_due_date\":0,\"payable_after_due_date\":0},\n \"extra\":{\"net_metered\":True,\"fpa_month\":\"2026-04\",\"history\":hist([\n  [\"2025-06\",943],[\"2025-07\",637],[\"2025-08\",665],[\"2025-09\",555],[\"2025-10\",522],[\"2025-11\",143],[\"2025-12\",121],\n  [\"2026-01\",114],[\"2026-02\",131],[\"2026-03\",187],[\"2026-04\",298,18957.94,27914],[\"2026-05\",599,32842.35,3531],[\"2026-06\",901]])\n  + []}})\n# KESC_0004 2026-03 billing row\ng=json.load(open(T+\"KESC_0004.json\")); \nfor h in g[\"extra\"][\"history\"]:\n    if h[\"month\"]==\"2026-03\": h.update(billed_amount=13564.05, payment=29351)\nwrite(T+\"KESC_0004.json\", g)\n\nwrite(T+\"IESCO_0004.json\", {\n \"bill_id\":\"IESCO_0004\",\"image\":\"context/train/bills/IESCO_0004.jpg\",\n \"notes\":[\"AMI layout: charges = Total Electricity Charges (energy) + Subsidies (subsidy, negative); total_charges = Net Electricity Charges; taxes [] with combined Taxes in total_taxes; payable_within = Grand Total.\",\n          \"Low-resolution photo (698x985); FPA month from the Urdu note (July 26).\"],\n \"level1\":{\"provider\":\"IESCO\",\"tariff\":\"A-1A(01)\",\"sanctioned_load_kw\":3,\"bill_month\":\"2026-09\",\"reading_date\":\"2026-09-25\",\n  \"issue_date\":\"2026-09-26\",\"due_date\":\"2026-10-08\",\"previous_reading\":9301,\"current_reading\":9459,\"units_consumed\":158,\n  \"charges\":[{\"type\":\"energy\",\"amount\":6102},{\"type\":\"subsidy\",\"amount\":-3332}],\"total_charges\":2770,\n  \"taxes\":[],\"total_taxes\":498,\"current_bill\":3267,\"arrears\":0,\"payable_within_due_date\":3535,\"payable_after_due_date\":3812},\n \"extra\":{\"net_metered\":False,\"fpa_month\":\"2026-07\",\"history\":hist([\n  [\"2025-09\",20,215,215],[\"2025-10\",163,1930,1930],[\"2025-11\",148,1971,1971],[\"2025-12\",102,1357,1357],\n  [\"2026-01\",105,1415,1415],[\"2026-02\",116,2016,2016],[\"2026-03\",104,2665,2665],[\"2026-04\",133,3130,3130],\n  [\"2026-05\",176,3634,3634],[\"2026-06\",197,894,3600],[\"2026-07\",110,566,0],[\"2026-08\",47,3198,3198]])}})\n\nwrite(T+\"LESCO_0005.json\", {\n \"bill_id\":\"LESCO_0005\",\"image\":\"context/train/bills/LESCO_0005.png\",\n \"notes\":[\"Net-
… [6160 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
ok
context/research/golden:
IESCO_netmeter_sample_2025-05.json
LESCO_netmeter_sample_2024-07.json
LESCO_netmeter_sample_2026-07.json

source/evals/golden:
IESCO_0004.json
KESC_0004.json
KESC_0008.json
LESCO_0005.json
LESCO_0006.json
```

</details>

### 🤖 Claude

Running the first full eval: `high` vs `original` image detail, in parallel.

<details><summary>🔧 Bash: Run eval at high and original image detail</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && (npm run eval -- --detail high > /private/tmp/claude-502/s/[number]/scratchpad/eval_high.log 2>&1 &) ; npm run eval -- --detail original > /private/tmp/claude-502/s/[number]/scratchpad/eval_orig.log 2>&1; sleep 1; while pgrep -f \"scripts/eval.ts --detail high\" >/dev/null; do sleep 5; done; tail -n +5 /private/tmp/claude-502/s/[number]/scratchpad/eval_high.log; echo =========; tail -n +5 /private/tmp/claude-502/s/[number]/scratchpad/eval_orig.log",
  "description": "Run eval at high and original image detail",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
Run 2026-12-05-08-54_gpt-6.2-sol_high: 8 bills

  IESCO_0004                     56/56  18s
  LESCO_0005                     54/55  19s
  KESC_0008                      39/39  19s
  KESC_0004                      39/39  21s
  LESCO_0006                     56/56  16s
  LESCO_netmeter_sample_2024-07  10/10  18s
  LESCO_netmeter_sample_2026-07  50/50  17s
  IESCO_netmeter_sample_2025-05  19/19  27s

Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 323/324 (99.7%)
Failed calls: 0

By field (below 100%):
  history.units                73/74

Mismatches:
  LESCO_0005 history.2025-07.units: expected 781 got -781

Saved evals/results/2026-12-05-08-54_gpt-6.2-sol_high.json (tokens in 49541, out 11817; avg 19.5s/bill)
=========
Run 2026-12-05-08-54_gpt-6.2-sol_original: 8 bills

  IESCO_0004                     54/56  17s
  LESCO_0005                     54/55  18s
  KESC_0008                      39/39  18s
  KESC_0004                      39/39  21s
  LESCO_0006                     56/56  15s
  LESCO_netmeter_sample_2024-07  10/10  18s
  LESCO_netmeter_sample_2026-07  50/50  17s
  IESCO_netmeter_sample_2025-05  19/19  24s

Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 321/324 (99.1%)
Failed calls: 0

By field (below 100%):
  history.units                71/74

Mismatches:
  IESCO_0004 history.2025-11.units: expected 148 got null
  IESCO_0004 history.2026-02.units: expected 116 got 118
  LESCO_0005 history.2025-07.units: expected 781 got -781

Saved evals/results/2026-12-05-08-54_gpt-6.2-sol_original.json (tokens in 52829, out 11103; avg 18.5s/bill)
```

</details>

<details><summary>🔧 Bash: Zoom on LESCO_0005 Jul 25 history cell</summary>

```
{
  "command": "C=/private/tmp/claude-502/s/[number]/scratchpad; node $C/crop.mjs ../context/train/bills/LESCO_0005.png $C/l5_jul.jpg 0.12 0.845 0.3 0.035 4 && echo ok",
  "description": "Zoom on LESCO_0005 Jul 25 history cell"
}
```

</details>

<details><summary>Result</summary>

```
ok
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/l5_jul.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/l5_jul.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Bash: Run eval with astra, terra and a repeat sol run</summary>

```
{
  "command": "python3 - <<'EOF'\nimport json\np='evals/golden/LESCO_0005.json'; g=json.load(open(p))\ng['extra']['history']=[h for h in g['extra']['history'] if h['month']!='2025-07']\ng['notes'][-1]=\"Jul 25 row overlaps the table header (sign of units and bill unclear); not labelled. Payments blank all year.\"\nopen(p,'w').write(json.dumps(g,indent=2)+\"\\n\")\nEOF\nS=/private/tmp/claude-502/s/[number]/scratchpad\nfor m in gpt-6.2-astra gpt-6.1-terra; do npm run eval -- --model $m --label cmp > $S/eval_$m.log 2>&1 & done\nnpm run eval -- --label repeat > $S/eval_sol2.log 2>&1; wait\nfor f in $S/eval_gpt-6.2-astra.log $S/eval_gpt-6.1-terra.log $S/eval_sol2.log; do echo \"=== $f\"; sed -n '/Level 1 fields/,/Saved/p' $f; done",
  "description": "Run eval with astra, terra and a repeat sol run",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
=== /private/tmp/claude-502/s/[number]/scratchpad/eval_gpt-6.2-astra.log
Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 322/322 (100.0%)
Failed calls: 0

By field (below 100%):

Mismatches:

Saved evals/results/2026-12-05-08-55_gpt-6.2-astra_high_cmp.json (tokens in 49541, out 9579; avg 17.5s/bill)
=== /private/tmp/claude-502/s/[number]/scratchpad/eval_gpt-6.1-terra.log
Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 321/322 (99.7%)
Failed calls: 0

By field (below 100%):
  extra.fpa_month              6/7

Mismatches:
  IESCO_0004 extra.fpa_month: expected "2026-07" got null

Saved evals/results/2026-12-05-08-55_gpt-6.1-terra_high_cmp.json (tokens in 47629, out 13635; avg 22s/bill)
=== /private/tmp/claude-502/s/[number]/scratchpad/eval_sol2.log
Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 321/322 (99.7%)
Failed calls: 0

By field (below 100%):
  history.units                72/73

Mismatches:
  IESCO_0004 history.2026-02.units: expected 116 got 118

Saved evals/results/2026-12-05-08-55_gpt-6.2-sol_high_repeat.json (tokens in 49541, out 11384; avg 19.1s/bill)
```

</details>

### 🤖 Claude

All three models score 128/128 on Level 1. The only misses are history cells on the low-resolution IESCO_0004 photo. Checking the Feb 26 cell, since sol has read it as 118 twice.

<details><summary>🔧 Bash: Zoom on IESCO_0004 Feb 26 history row</summary>

```
{
  "command": "C=/private/tmp/claude-502/s/[number]/scratchpad; node $C/crop.mjs ../context/train/bills/IESCO_0004.jpg $C/i4_feb.jpg 0.03 0.7 0.45 0.035 5 && echo ok",
  "description": "Zoom on IESCO_0004 Feb 26 history row"
}
```

</details>

<details><summary>Result</summary>

```
ok
```

</details>

<details><summary>🔧 Read: /private/tmp/claude-502/s/[number]/scratchpad/i4_feb.jpg</summary>

```
{
  "file_path": "/private/tmp/claude-502/s/[number]/scratchpad/i4_feb.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/extract.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/extract.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { providerFromFileName } from \"./extract\";\nimport { loadPrompt, parsePrompt } from \"./prompts\";\n\ndescribe(\"providerFromFileName\", () => {\n  it.each([\n    [\"KESC_0008.png\", \"KE\"],\n    [\"bills/LESCO_0006.png\", \"LESCO\"],\n    [\"/x/y/IESCO_0004.jpg\", \"IESCO\"],\n    [\"iesco_0002.jpg\", \"IESCO\"],\n    [\"my-bill.png\", null],\n    [\"KESCO.png\", null],\n  ])(\"%s → %s\", (name, provider) => {\n    expect(providerFromFileName(name)).toBe(provider);\n  });\n});\n\ndescribe(\"prompts\", () => {\n  it(\"reads the version header and strips it from the text\", () => {\n    const p = parsePrompt(\"x\", \"<!-- version: 3 -->\\nHello\\n\");\n    expect(p).toEqual({ name: \"x\", version: \"3\", text: \"Hello\" });\n  });\n\n  it(\"rejects a prompt without a version header\", () => {\n    expect(() => parsePrompt(\"x\", \"Hello\")).toThrow(/version/);\n  });\n\n  it(\"loads the extraction prompt from prompts/\", () => {\n    const p = loadPrompt(\"extract\");\n    expect(p.version).toMatch(/^\\d+$/);\n    expect(p.text).toContain(\"Copy, don't compute\");\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Bash: Run tests, typecheck and lint</summary>

```
{
  "command": "npx vitest run 2>&1 | tail -4 && npm run typecheck 2>&1 | tail -2 && npm run lint 2>&1 | tail -5; ls evals/results; cat evals/README.md scripts/README.md prompts/README.md",
  "description": "Run tests, typecheck and lint"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/extract.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
Tests  144 passed (144)
   Start at  13:56:25
   Duration  441ms (import 62%, transform 28%, tests 8%, worker 2%)

Generating route types...
✓ Types generated successfully

> utility-bill-decoder@0.1.0 lint
> eslint

2026-12-05-08-52_gpt-6.2-sol_high.json
2026-12-05-08-54_gpt-6.2-sol_high.json
2026-12-05-08-54_gpt-6.2-sol_original.json
2026-12-05-08-55_gpt-6.1-terra_high_cmp.json
2026-12-05-08-55_gpt-6.2-astra_high_cmp.json
2026-12-05-08-55_gpt-6.2-sol_high_repeat.json
# Evals

- `golden/`: hand-checked expected extractions for the training bills and research samples (never the scored test bills).
- `results/`: saved eval runs.
# Scripts

Local CLI commands (CSV generation, extraction eval). Run with `npx tsx` via the npm scripts in `package.json`.
# Prompts

Versioned prompt files sent to the models (part of the submission trajectory). Never inline prompts in code.
```

</details>

### 🤖 Claude

All 144 tests pass; typecheck and lint are clean. Now the docs: eval README, record 003 results, a new record for the layout-mapping decision you just made, and the PLAN/CLAUDE.md updates.

<details><summary>🔧 Bash: Read decisions index and CLAUDE.md commands</summary>

```
{
  "command": "cat docs/decisions/README.md && sed -n '/^## Commands/,/^## Non/p' ../CLAUDE.md",
  "description": "Read decisions index and CLAUDE.md commands"
}
```

</details>

<details><summary>Result</summary>

```
# Decision records

Short records of the key design decisions for the Utility Bill Decoder (10P App Challenge 001).
Each record covers the context, the options considered, the decision, the evidence behind it and its consequences.

| # | Decision | Status |
|---|----------|--------|
| [001](001-architecture.md) | Pipeline: vision extraction → validation → deterministic calculations → LLM phrasing | Accepted |
| [002](002-tech-stack.md) | Tech stack: Next.js + TypeScript, deployed on Vercel | Accepted |
| [003](003-model-selection.md) | Models: `gpt-6.2-sol` extraction, `gpt-6.2-astra` verification, `gpt-5.4-mini` phrasing | Accepted |
| [004](004-verification.md) | Verification: arithmetic checks, second read on an enhanced image, targeted re-reads, null fallback | Accepted |
| [005](005-net-metered-and-meter-change-bills.md) | Net-metered bills and meter changes: readings, units, registers and history | Accepted |
| [006](006-testing-strategy.md) | Testing: test-first for deterministic code, eval set for extraction, guards on phrasing | Accepted |
| [007](007-branding.md) | Branding: 10Pearls Indigo V2 adapted for web; no Avenir files; logo on the public URL | Accepted |

Status values: **Accepted**, **Open**, **Superseded by NNN**.
## Commands

Run from `source/` (Node 24+, Next.js 16.5; read `source/AGENTS.md`: check `node_modules/next/dist/docs/` before using Next APIs).

- `npm install`: install pinned dependencies
- `npm run dev`: dev server at http://localhost:3000
- `npm test` / `npm run test:watch`: Vitest unit tests (`lib/**/*.test.ts`, `scripts/**/*.test.ts`)
- `npm run typecheck`: `next typegen` + `tsc --noEmit`
- `npm run lint`: ESLint
- `npm run build`: production build
- Extraction eval and CSV generation: added in M3 and M5

## Non-negotiable rules (from the participant guide)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/docs/decisions/008-level1-layout-mapping.md</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/docs/decisions/008-level1-layout-mapping.md",
  "content": "# 008 — Level 1 mapping per bill layout\n\n- **Status:** Accepted\n- **Date:** 2026-12-05\n\n## Context\n\nThe guide's Level 1 rules were written around itemised bills (the KE example, KESC_0008).\nA survey of the 10 scored test bills (layouts only, no values recorded) found four layouts:\n\n| Layout | Test bills | Training / research examples |\n|---|---|---|\n| KE \"Bill Calculation\", one reading row | 3 | KESC_0008 |\n| KE time-of-use (Energy Off Peak / Peak rows) | 1 | KESC_0004 (net-metered variant) |\n| IESCO / LESCO AMI \"Bill Charges Breakdown\" | 5 (3 IESCO, 2 LESCO) | IESCO_0004, LESCO_0005, LESCO_0006, research LESCO 2026 |\n| LESCO older \"LESCO CHARGES / GOVT. CHARGES / TOTAL CHARGES\" | 1 | research LESCO 2024 and IESCO 2025 (same family) |\n\nNo test bill shows net metering or a meter change. One IESCO test bill is a folded photo with handwritten notes on it.\n\nThe AMI layout prints no itemised charge lines. Its left column has Total Electricity Charges, Subsidies, Net Electricity Charges, Taxes (one combined figure) and Current Bill. The right column has Arrears, Installment, Adjustments, W.E Credit, Lock Open Credit and Total FPA. Grand Total = Current Bill + Total FPA + arrears.\n\n## Options considered (AMI layout)\n\n| Option | charges | total_charges | Assessment |\n|---|---|---|---|\n| **A. Left column only** | energy = Total Electricity Charges; subsidy = −Subsidies | Net Electricity Charges | Lines add up to the subtotal; subtotal + taxes = current bill. FPA sits in the right-hand column, outside the current bill. **Chosen.** |\n| B. Left column + FPA | as A, plus fpa = Total FPA | Net Electricity Charges | FPA is a real charge, but the lines no longer add up to the printed subtotal |\n| C. \"Total\" by name | as A | Total Electricity Charges | Takes the label literally; the subtotal ignores the subsidy line above it |\n\n## Decision\n\n- **AMI layout:** option A. `taxes: []` with the combined Taxes figure in `total_taxes`. `current_bill` = Current Bill; `payable_within_due_date` = Grand Total; `arrears` = Arrears (`39411 / 2` → amount only). Total FPA is kept internally (`fpa.amount`) for Level 2.\n- **KE:** charges are the lines down to the \"Electricity Charges\" subtotal (Amount column only); taxes are the lines down to \"Taxes and Duties\"; `arrears` = Previous Dues. Lines after the current bill (Net Metering Benefit, Opening Balance, Outstanding Balance) are not charges.\n- **KE net-metered bills with no \"Amount Payable within Due Date\" line:** use the Amount Due box (`Rs. 0`).\n- **Older LESCO/IESCO layout:** charges from the LESCO/IESCO CHARGES section, taxes from GOVT. CHARGES down to its TOTAL (\"… ON FPA\" lines classified like their base tax); lines below that TOTAL are not taxes.\n- **Time-of-use readings** (two \"Energy\" rows): readings `null`, following the \"more than one register\" rule in [005](005-net-metered-and-meter-change-bills.md).\n- **Handwriting** on photographed bills is ignored; only printed values are copied.\n\nAll of this is written into `prompts/extract.md`, and the golden files follow it.\n\n## Consequences\n\n- If the answer key reads the AMI layout differently (option B or C), `charges` and/or `total_charges` are lost on up to 5 test bills; the other 16 fields are unaffected.\n- The AMI-layout arithmetic check in [004](004-verification.md) is: energy − subsidy = Net Electricity Charges; Net + Taxes = Current Bill (±1 for rounding); Current Bill + Total FPA + Arrears = Grand Total.\n"
}
```

</details>

<details><summary>🔧 Bash: Update records 003 and README index, CLAUDE.md, and READMEs</summary>

````
{
  "command": "python3 - <<'EOF'\np='docs/decisions/README.md'; s=open(p).read()\ns=s.replace(\"| [007](007-branding.md) | Branding: 10Pearls Indigo V2 adapted for web; no Avenir files; logo on the public URL | Accepted |\",\n\"| [007](007-branding.md) | Branding: 10Pearls Indigo V2 adapted for web; no Avenir files; logo on the public URL | Accepted |\\n| [008](008-level1-layout-mapping.md) | Level 1 mapping per bill layout (KE, IESCO/LESCO AMI, older LESCO) | Accepted |\")\nopen(p,'w').write(s)\n\np='docs/decisions/003-model-selection.md'; s=open(p).read()\ns=s.replace(\"## Decision\\n\",\"\"\"## Re-run with the full prompt (M3, 2026-12-05)\n\nThe eval command (`npm run eval`) ran the production prompt (`prompts/extract.md` v1, strict structured outputs) on 8 golden bills: the 5 training bills and 3 net-metered research samples. Scored values: 128 Level 1 fields, plus net-metering flag, FPA month and history cells (322 in total). Results are in `evals/results/`.\n\n| Model | Image detail | Level 1 (of 128) | All values (of 322) | Avg latency | Misses |\n|---|---|---|---|---|---|\n| gpt-6.2-sol (run 1) | high | 128 | 321* | 19.5 s | one history cell |\n| gpt-6.2-sol (run 2) | high | 128 | 321 | 19.1 s | IESCO_0004 Feb 26 units 116 → 118 (low-resolution photo) |\n| gpt-6.2-sol | original | 128 | 319* | 18.5 s | two history cells on IESCO_0004 |\n| gpt-6.2-astra | high | 128 | **322** | 17.5 s | none |\n| gpt-6.1-terra | high | 128 | 321 | 22.0 s | IESCO_0004 FPA month `null` |\n\n\\\\* Run before an ambiguous golden cell (LESCO_0005 Jul 25 units, overlapping the table header) was removed; out of 324.\n\nFindings:\n\n- With the full prompt, every model gets every Level 1 field right on the eval set, including the net-metered and meter-change samples. The eval set no longer separates the models on Level 1; the remaining differences are history cells on the smallest, blurriest photo.\n- `original` detail gave no gain over `high` and slightly more history misreads, so `high` stays the default.\n- The decision below is unchanged. Astra's clean run supports its role as the second reader in [004](004-verification.md).\n\n## Decision\n\"\"\")\nopen(p,'w').write(s)\n\np='../CLAUDE.md'; s=open(p).read()\ns=s.replace(\"- Extraction eval and CSV generation: added in M3 and M5\",\"- `npm run eval`: extraction eval on the golden bills (`-- --bills A,B`, `--model`, `--detail`, `--effort`, `--rescore .cache/eval/<run>`); results in `evals/results/`\\n- CSV generation: added in M5\")\nopen(p,'w').write(s)\nEOF\ncat > evals/README.md <<'EOF'\n# Evals\n\nExtraction is measured against expected values (golden files), never against the scored test bills (record 006).\n\n## Golden files\n\n- `golden/*.json`: the 5 training bills.\n- `../../context/research/golden/*.json`: the 3 net-metered research samples. They're kept out of git with the images, because one sample shows unredacted personal data.\n\nFormat (`lib/eval.ts` → `Golden`):\n\n```json\n{\n  \"bill_id\": \"KESC_0008\",\n  \"image\": \"context/train/bills/KESC_0008.png\",\n  \"notes\": [\"why hard fields have the values they have\"],\n  \"level1\": { \"...\": \"Level 1 fields; only the keys present are scored\" },\n  \"extra\": { \"net_metered\": false, \"fpa_month\": \"2026-02\", \"history\": [{ \"month\": \"2025-07\", \"units\": 239 }] }\n}\n```\n\nValues were drafted from the images by the coding assistant following records 005 and 008, then checked against the bills' own arithmetic. Cells that can't be read with certainty are left out rather than guessed.\n\n## Running\n\n```bash\nnpm run eval                                  # all golden bills\nnpm run eval -- --bills KESC_0008,LESCO_0006  # a subset\nnpm run eval -- --model gpt-6.2-astra --detail original\nnpm run eval -- --rescore .cache/eval/<run>   # re-score saved extractions after a golden-file fix\n```\n\nEach run prints per-bill scores, per-field accuracy and every mismatch, then saves a summary to `results/<run>.json`. Raw ex
… [969 more characters truncated]
````

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/docs/decisions/008-level1-layout-mapping.md (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
done
```

</details>

<details><summary>🔧 Bash: Update CLAUDE.md and PLAN progress, show changes</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && date +%H:%M && python3 - <<'EOF'\np='CLAUDE.md'; s=open(p).read()\ns=s.replace(\"- Net-metered and meter-change bills follow [005](source/docs/decisions/005-net-metered-and-meter-change-bills.md).\",\n\"- Net-metered and meter-change bills follow [005](source/docs/decisions/005-net-metered-and-meter-change-bills.md).\\n- Which printed line maps to which Level 1 field, per layout (KE, IESCO/LESCO AMI, older LESCO), follows [008](source/docs/decisions/008-level1-layout-mapping.md).\")\nopen(p,'w').write(s)\n\np='PLAN.md'; s=open(p).read()\ns=s.replace(\"| M3 | Extraction v1 + eval set | Sat 21:00 | ⬜ |\",\"| M3 | Extraction v1 + eval set | Sat 21:00 | ✅ |\")\ns=s.replace(\"\"\"## M3 — Extraction v1 + eval set\n\n- [ ] Survey test-bill **layouts only** (no values recorded): count of net-metered and meter-change bills, providers, image quality\n- [ ] Extraction prompt (`prompts/extract.md`) with every guide rule and all observed layouts (KE, LESCO old/new, IESCO, net-metered)\n- [ ] Extraction call: image preprocessing, strict structured output, normalisation\n- [ ] Golden files for the 5 training bills + 3 research samples (drafted by Claude)\n- [ ] 🧑 Spot-check the golden files, especially hard fields\n- [ ] Eval command: per-field and per-bill accuracy, mismatches listed, results saved\n- [ ] First eval run; re-run the model comparison with the full prompt and update record 003 if needed\n- [ ] Commit\"\"\",\"\"\"## M3 — Extraction v1 + eval set ✅\n\n- [x] Survey test-bill **layouts only** (no values recorded): count of net-metered and meter-change bills, providers, image quality (record 008)\n- [x] Extraction prompt (`prompts/extract.md`) with every guide rule and all observed layouts (KE, LESCO old/new, IESCO, net-metered)\n- [x] Extraction call: image preprocessing, strict structured output, normalisation\n- [x] Golden files for the 5 training bills + 3 research samples (drafted by Claude)\n- [ ] 🧑 Spot-check the golden files, especially hard fields (listed in each file's `notes`)\n- [x] Eval command: per-field and per-bill accuracy, mismatches listed, results saved\n- [x] First eval run; re-run the model comparison with the full prompt and update record 003 if needed\n- [x] Commit\"\"\")\ns=s.replace(\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n\",\n\"\"\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\n\n- **Sat 13:59**: M3 done. Test set: 4 KE (1 time-of-use), 5 IESCO/LESCO AMI layout (1 folded photo with handwriting), 1 older LESCO; no net-metered or meter-change bills. AMI mapping chosen (record 008). Prompt v1 + `npm run eval`: 128/128 Level 1 fields on 8 golden bills for sol, astra and terra; only history cells on the low-res IESCO_0004 photo differ (record 003). `high` detail kept. Golden spot-check pending (🧑).\n\"\"\")\nopen(p,'w').write(s)\nEOF\ngit status --short",
  "description": "Update CLAUDE.md and PLAN progress, show changes"
}
```

</details>

<details><summary>Result</summary>

```
13:57
 M .gitignore
 M CLAUDE.md
 M PLAN.md
 M source/docs/decisions/003-model-selection.md
 M source/docs/decisions/README.md
 M source/evals/README.md
 M source/lib/openai.ts
 M source/package.json
 M source/prompts/README.md
 M source/scripts/README.md
?? source/docs/decisions/008-level1-layout-mapping.md
?? source/evals/golden/IESCO_0004.json
?? source/evals/golden/KESC_0004.json
?? source/evals/golden/KESC_0008.json
?? source/evals/golden/LESCO_0005.json
?? source/evals/golden/LESCO_0006.json
?? source/evals/results/2026-12-05-08-52_gpt-6.2-sol_high.json
?? source/evals/results/2026-12-05-08-54_gpt-6.2-sol_high.json
?? source/evals/results/2026-12-05-08-54_gpt-6.2-sol_original.json
?? source/evals/results/2026-12-05-08-55_gpt-6.1-terra_high_cmp.json
?? source/evals/results/2026-12-05-08-55_gpt-6.2-astra_high_cmp.json
?? source/evals/results/2026-12-05-08-55_gpt-6.2-sol_high_repeat.json
?? source/lib/eval.test.ts
?? source/lib/eval.ts
?? source/lib/extract.test.ts
?? source/lib/extract.ts
?? source/lib/image.ts
?? source/lib/prompts.ts
?? source/prompts/extract.md
?? source/scripts/eval.ts
```

</details>

<details><summary>🔧 Bash: Commit M3 work</summary>

```
{
  "command": "sed -i '' 's/- \\*\\*Sat 13:59\\*\\*: M3 done/- **Sat 13:57**: M3 done/' PLAN.md && git add -A && git status --short | grep -i \"env\\|context\" ; git commit -q -F - <<'EOF'\nM3: extraction v1, golden files and eval command\n\n- prompts/extract.md (v1): every guide rule plus KE, KE time-of-use,\n  IESCO/LESCO AMI, older LESCO and net-metered layouts\n- lib/extract.ts: image prep (sharp), strict structured output, normalise,\n  Level 1 projection; lib/prompts.ts loads versioned prompt files\n- lib/eval.ts (test-first) + scripts/eval.ts (npm run eval): per-field and\n  per-bill accuracy, mismatches, saved results, re-score from cache\n- Golden files for the 5 training bills (research-sample goldens stay in\n  git-ignored context/)\n- Record 008: Level 1 mapping per layout (AMI: left column only)\n- Record 003: full-prompt re-run; sol, astra and terra all 128/128 on\n  Level 1; high detail kept\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nEOF\ngit log --oneline -1",
  "description": "Commit M3 work"
}
```

</details>

<details><summary>Result</summary>

```
46cccf6 M3: extraction v1, golden files and eval command
```

</details>

### 🤖 Claude

M3 is done and committed (`46cccf6`).

**Results:** the extraction prompt plus `npm run eval` scored **128/128 Level 1 fields** on the 8 golden bills (5 training bills, 3 net-metered research samples). That held for sol, astra and terra. The only misses were history cells on the small, blurry IESCO_0004 photo, which don't affect Level 1. The eval set is now too easy to separate the models, so the M4 checks and second read are what will catch errors on the test bills. Sending full-resolution images (`original`) didn't help, so the default stays `high`. Details are in `source/docs/decisions/003-model-selection.md`.

**What the 10 test bills look like** (layouts only, no values recorded):
- 4 KE bills. One is time-of-use, with separate off-peak and peak reading rows, so its readings will be `null` under record 005.
- 5 IESCO/LESCO bills in the newer layout. One is a folded photo with handwritten notes on it; the prompt tells the model to ignore handwriting.
- 1 LESCO bill in the older layout.
- None are net-metered or show a meter change.

**Built:**
- `prompts/extract.md` (version 1)
- `lib/extract.ts` (image preparation and the model call)
- `lib/eval.ts` (scoring, tests written first) and `scripts/eval.ts`
- 5 training golden files. The 3 research-sample golden files stay in the git-ignored `context/research/golden/`, because one sample shows personal data.
- Record 008, which holds your choice for the newer IESCO/LESCO layout: `charges` is energy plus subsidy, and `total_charges` is Net Electricity Charges.

I copied the root `.env` to `source/.env` so the scripts and app can find the API key. Both copies are git-ignored. All 144 tests pass; typecheck and lint are clean.

**Your one task: spot-check the golden files.** Each file's `notes` lists its hard fields. Please look at these in particular:
- **LESCO_0005:**
  - The charges values are printed one row above their labels. I matched them using the bill's own sums.
  - Tariff is `A-1b(03)T`, printed over its own label.
  - `units_consumed` is `null` because no single total is printed.
  - `payable_after_due_date` is `null` because the bill says "NOT TO BE PAID".
- **KESC_0004:** `payable_within_due_date` is `0`, taken from the Amount Due box. The Net Metering Benefit line is not counted as a charge.
- **LESCO_0006:** arrears is printed as `39411 / 2`; I took `39411`.
- **IESCO_0004:** the FPA month (July 2026) comes from the Urdu note.

Next is M4 (verification). Tell me when to start.

### 🧑 User

where can i find these files to spot check

### 🤖 Claude

The files to check and the bill image each one comes from:

| Golden file | Bill image |
|---|---|
| `source/evals/golden/KESC_0004.json` | `context/train/bills/KESC_0004.png` |
| `source/evals/golden/LESCO_0005.json` | `context/train/bills/LESCO_0005.png` |
| `source/evals/golden/LESCO_0006.json` | `context/train/bills/LESCO_0006.png` |
| `source/evals/golden/IESCO_0004.json` | `context/train/bills/IESCO_0004.jpg` |
| `source/evals/golden/KESC_0008.json` | `context/train/bills/KESC_0008.png` (copied from the guide's worked example, so low priority) |
| `context/research/golden/IESCO_netmeter_sample_2025-05.json` | `context/research/IESCO_netmeter_sample_2025-05.png` |
| `context/research/golden/LESCO_netmeter_sample_2024-07.json` | `context/research/LESCO_netmeter_sample_2024-07.png` |
| `context/research/golden/LESCO_netmeter_sample_2026-07.json` | `context/research/LESCO_netmeter_sample_2026-07.png` |

All paths are relative to `~/code/app-challenge-01/`.

To open a golden file next to its bill image (macOS):

```
! open source/evals/golden/LESCO_0005.json context/train/bills/LESCO_0005.png
```

Each file has three parts:
- `notes` at the top lists the hard fields.
- `level1` holds the values that are scored.
- `extra.history` holds the bill-history months.

If you find a wrong value, either edit the JSON directly or tell me the correction. Then I'll run `npm run eval -- --rescore` to re-score the saved extractions against the fixed files, with no new API calls.

<a id="h8"></a>

### 🧑 User

did you mainly want me to verify these points from the images?

### 🤖 Claude

Yes, mainly those points. Some are judgment calls and some are hard-to-read values, and they need different checks:

**Interpretation calls (do you agree with the rule?):**
- **KESC_0004:** `payable_within_due_date` = `0`, taken from the Amount Due box because there's no "Amount Payable within Due Date" line. The Net Metering Benefit (−114,640.13) is left out of charges because it's printed after the current bill.
- **LESCO_0005:**
  - `units_consumed` = `null`, because only per-register units are printed and no total.
  - `payable_after_due_date` = `null`, because the bill says "NOT TO BE PAID".
- **LESCO_0006:** arrears printed as `39411 / 2` → `39411`. I read the `/ 2` as the age of the arrears, not part of the amount.

**Hard-to-read values (is my reading right?):**
- **LESCO_0005:**
  - The breakdown amounts are printed one row above their labels. I matched them using the bill's own sums: 17,367.77 + 3,358.23 = 20,726 (current bill), and 20,726 − 75,496 = −54,770 (Grand Total, printed as `54770CR`).
  - The tariff is printed over its own label. I read it as `A-1b(03)T`.
- **IESCO_0004:** the FPA month is July 2026, read from the Urdu note ("جولائی 26").

Every other value was read straight off the image, and the bills' own totals add up. I don't expect problems there, so a quick skim is enough if you have time. The research-sample files are lower priority because they aren't scored.

### 🧑 User

The values look right. i'll switch to a new session and to start M4

<details><summary>🔧 Bash: Tick spot-check in PLAN and commit</summary>

```
{
  "command": "T=$(date +%H:%M) && python3 - \"$T\" <<'EOF'\nimport sys\nt=sys.argv[1]; p='PLAN.md'; s=open(p).read()\ns=s.replace(\"- [ ] 🧑 Spot-check the golden files, especially hard fields (listed in each file's `notes`)\",\"- [x] 🧑 Spot-check the golden files, especially hard fields (listed in each file's `notes`)\")\ns=s.replace(\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n\",\nf\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n- **Sat {t}**: Golden files spot-checked by the user; values confirmed. Next: M4 in a fresh session.\\n\")\nopen(p,'w').write(s)\nEOF\ngit commit -qam \"PLAN: golden files spot-checked; M3 fully closed\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\" && git log --oneline -1",
  "description": "Tick spot-check in PLAN and commit"
}
```

</details>

<details><summary>Result</summary>

```
48ec219 PLAN: golden files spot-checked; M3 fully closed
```

</details>

### 🤖 Claude

I've ticked the spot-check in `PLAN.md`, added a line to the progress log and committed it (`48ec219`), so M3 is closed.

For M4 in the new session, `PLAN.md` and records 004 and 008 have what it needs. Record 008 already lists the arithmetic checks for the IESCO/LESCO "Bill Charges Breakdown" layout.
