# M2 Core domain

Session `3cbd724f-eb5d-47a6-89cc-30e790dd7ad1`, started Sat 2026-12-05 13:37 PKT.

### 🧑 User

start M2

<details><summary>🔧 Bash: Read plan and list source layout</summary>

```
{
  "command": "cat PLAN.md && ls source source/docs/decisions source/lib 2>/dev/null && git branch -a",
  "description": "Read plan and list source layout"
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
| M2 | Core domain, test-first: schemas, normalisation, projection, CSV I/O | Sat 17:00 | ⬜ |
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
… [6399 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read decision records and config</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat docs/decisions/001-architecture.md docs/decisions/005-net-metered-and-meter-change-bills.md docs/decisions/006-testing-strategy.md docs/decisions/004-verification.md && cat package.json vitest.config.mts lib/config.ts && ls scripts evals prompts && ls ../context ../context/test/csv ../context/train/bills",
  "description": "Read decision records and config"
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
… [15174 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Inspect CSV templates and convert guide to text</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && head -c 1500 context/test/csv/level1.csv; echo; head -5 context/test/csv/level2.csv; echo; mkdir -p /private/tmp/claude-502/s/[number]/scratchpad/guide && textutil -convert txt -output /private/tmp/claude-502/s/[number]/scratchpad/guide/guide.txt \"context/AI App Challenge — Participant Guide.docx\" && wc -l /private/tmp/claude-502/s/[number]/scratchpad/guide/guide.txt",
  "description": "Inspect CSV templates and convert guide to text"
}
```

</details>

<details><summary>🔧 Bash: Read participant guide text</summary>

```
{
  "command": "cat /private/tmp/claude-502/s/[number]/scratchpad/guide/guide.txt",
  "description": "Read participant guide text"
}
```

</details>

<details><summary>Result</summary>

```
bill_id,json
IESCO_0002,
IESCO_0003,
IESCO_0005,
KESC_0002,
KESC_0003,
KESC_0005,
KESC_0006,
LESCO_0001,
LESCO_0002,
LESCO_0008,

bill_id,question_id,question,answer
IESCO_0002,Q1,Is this a net-metered (solar) connection or a standard connection? How did you tell?,
IESCO_0002,Q2,Which month in the last 12 months had the highest units consumed?,
IESCO_0002,Q3,"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?",
IESCO_0002,Q4,"If I don't pay on time, what late payment surcharges will be added?",

     242 /private/tmp/claude-502/s/[number]/scratchpad/guide/guide.txt
```

</details>

<details><summary>Result</summary>

```
10P App Challenge — Challenge 001   Participant Guide 
Challenge 001: Utility Bill Decoder
1. The challenge
Over one weekend, build an AI-powered app that reads an electricity bill, pulls out its details and explains them in plain language.
Most people find their electricity bill hard to follow. It mixes tariff slabs, taxes, fuel adjustments and many line items, and each provider lays it out differently. The input is a K-Electric, LESCO or IESCO bill as a scanned image, screenshot or photo. Layouts vary: some bills are tilted or partly in Urdu, and names, addresses and ID numbers are covered with grey boxes.
1.1 What you build
Your project has three parts. All three are required.
Part
Task
Output
Level 1: Extraction
Extract non-identifying billing details, readings, charges, taxes and payable amounts
One JSON object per bill, in level1.csv
Level 2: Explanation and questions
Answer customer questions using the bill. Some answers need calculations or estimates
One text answer per bill and question, in level2.csv
The app
A user interface where someone uploads a bill, sees the extracted details and asks questions
A working UI, described in section 7
Your solution generates both CSV files by running on the test bills. The app uses the same extraction and answering logic.
2. Schedule and links
All data is released when the challenge opens on Friday. Submissions close Sunday at 11:59 PM PKT.
When (PKT)
What to do
Friday 04/12/2026
Challenge opens. Download the training bills, test bills and CSV templates. Set up an API key for your chosen AI platform like Anthropic, OpenAI, Grok etc.
Friday → Sunday
Build your solution and app, then run it on the test bills to generate both CSV files.
Sunday 06/12/2026, 11:59 PM
Submission deadline. Late submissions aren't accepted.
After the deadline
Submissions are scored, reviewed and the results published.

Resource
Link
Challenge details and bills
app-challenge.10pearls.com
Submission portal
app-challenge.10pearls.com/submit
You can resubmit until the deadline. Only your latest submission is scored.
3. Allowed tools and AI rules
You can use any LLM and any AI coding tool. List everything you used.
	•	LLMs in your solution: any model from any provider. You pay for your own usage. Free options, such as Google AI Studio's Gemini API, are fine.
	•	AI coding assistants: allowed, such as Claude Code, Cursor, Codex, Copilot or ChatGPT. List them in the README's AI usage section.
	•	OCR: local OCR libraries such as Tesseract or Padd
… [13081 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read OpenAI wrapper and folder READMEs</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat lib/openai.ts | head -80 && cat evals/README.md prompts/README.md scripts/README.md && cat tsconfig.json && ls -la ../context/train/bills ../context/research",
  "description": "Read OpenAI wrapper and folder READMEs"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Thin wrapper around the OpenAI SDK.
 * - Retries with exponential backoff (SDK built-in: 408/409/429/5xx and connection errors).
 * - A per-request timeout.
 * - Errors translated into one `ModelError` type with a plain-language message,
 *   safe to show in the UI (no request bodies, no bill content).
 */
import OpenAI, {
  APIConnectionError,
  APIConnectionTimeoutError,
  APIError,
  AuthenticationError,
  BadRequestError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
} from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { ResponseInput } from "openai/resources/responses/responses";
import type { z } from "zod";
import { ConfigError, getApiKey } from "./config";

export const DEFAULT_TIMEOUT_MS = 120_000;
export const DEFAULT_MAX_RETRIES = 4;

export type ModelErrorKind =
  | "missing_key"
  | "auth"
  | "model_not_found"
  | "rate_limit"
  | "timeout"
  | "connection"
  | "bad_request"
  | "refusal"
  | "empty_output"
  | "unknown";

export class ModelError extends Error {
  constructor(
    public readonly kind: ModelErrorKind,
    message: string,
    public readonly model?: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "ModelError";
  }
}

let cached: OpenAI | undefined;

export function getClient(): OpenAI {
  if (!cached) {
    let apiKey: string;
    try {
      apiKey = getApiKey();
    } catch (err) {
      if (err instanceof ConfigError) throw new ModelError("missing_key", err.message);
      throw err;
    }
    cached = new OpenAI({ apiKey, maxRetries: DEFAULT_MAX_RETRIES, timeout: DEFAULT_TIMEOUT_MS });
  }
  return cached;
}

/** Map any error thrown by the SDK to a `ModelError` with a clear message. */
export function toModelError(err: unknown, model?: string): ModelError {
  if (err instanceof ModelError) return err;
  const on = model ? ` (model ${model})` : "";
  const wrap = (kind: ModelErrorKind, message: string) =>
    new ModelError(kind, message, model, { cause: err });

  // Order matters: subclasses before their parents.
  if (err instanceof APIConnectionTimeoutError) return wrap("timeout", `The model request timed out${on}. Try again.`);
  if (err instanceof APIConnectionError) return wrap("connection", `Couldn't reach the OpenAI API${on}. Check your connection and try again.`);
  if (err instanceof AuthenticationError || err instanceof PermissionDeniedError)
    return wrap("auth", `The OpenAI API key was rejected${on}. Check OPENAI
… [2379 more characters truncated]
```

</details>

<details><summary>🔧 Read: ~/code/app-challenge-01/context/train/bills/KESC_0008.png</summary>

```
{
  "file_path": "~/code/app-challenge-01/context/train/bills/KESC_0008.png"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Read: ~/code/app-challenge-01/context/train/bills/IESCO_0004.jpg</summary>

```
{
  "file_path": "~/code/app-challenge-01/context/train/bills/IESCO_0004.jpg"
}
```

</details>

<details><summary>Result</summary>

```
[image omitted]
```

</details>

<details><summary>🔧 Bash: Check CSV encoding and test conventions</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && file context/test/csv/*.csv && head -c 3 context/test/csv/level1.csv | xxd && grep -c . context/test/csv/level2.csv && cat source/lib/openai.test.ts | head -30",
  "description": "Check CSV encoding and test conventions"
}
```

</details>

<details><summary>Result</summary>

```
context/test/csv/level1.csv: CSV text
context/test/csv/level2.csv: CSV text
[number]: 6269 6c                                  bil
121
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
```

</details>

### 🤖 Claude

Writing the normalisation tests first.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/normalise.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/normalise.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { parseAmount, parseDate, parseMonth, parseNumber } from \"./normalise\";\n\ndescribe(\"parseAmount\", () => {\n  it.each([\n    [\"Rs. 19,964\", 19964],\n    [\"Rs.3,574\", 3574],\n    [\"3,430.24\", 3430.24],\n    [\"2577.00\", 2577],\n    [\"38209CR\", -38209],\n    [\"38,209 CR\", -38209],\n    [\"38209 Cr.\", -38209],\n    [\"Rs. -0.53\", -0.53],\n    [\"-2,577.00\", -2577],\n    [\"(1,234.50)\", -1234.5],\n    [\"1,234 DR\", 1234],\n    [\"PKR 500\", 500],\n    [\"0\", 0],\n    [\"0.00\", 0],\n    [\"  267 \", 267],\n  ])(\"%s → %s\", (text, expected) => {\n    expect(parseAmount(text)).toBe(expected);\n  });\n\n  it.each([null, undefined, \"\", \"  \", \"-\", \"—\", \"N/A\", \"abc\", \"1,2,3x\", \"12-34\"])(\n    \"%s → null\",\n    (text) => {\n      expect(parseAmount(text)).toBeNull();\n    },\n  );\n\n  it(\"never rounds\", () => {\n    expect(parseAmount(\"520.21\")).toBe(520.21);\n    expect(parseAmount(\"0.3504\")).toBe(0.3504);\n  });\n});\n\ndescribe(\"parseNumber\", () => {\n  it.each([\n    [\"3\", 3],\n    [\"3 KW\", 3],\n    [\"5.00 kW\", 5],\n    [\"8,970\", 8970],\n    [\"151 units\", 151],\n    [\"-812\", -812],\n  ])(\"%s → %s\", (text, expected) => {\n    expect(parseNumber(text)).toBe(expected);\n  });\n\n  it.each([null, \"\", \"-\", \"x\", \"1.2.3\"])(\"%s → null\", (text) => {\n    expect(parseNumber(text)).toBeNull();\n  });\n});\n\ndescribe(\"parseDate\", () => {\n  it.each([\n    [\"22nd Sep 2026\", \"2026-09-22\"],\n    [\"21st Apr 2026\", \"2026-04-21\"],\n    [\"1st Jan 2026\", \"2026-01-01\"],\n    [\"3rd Mar 2026\", \"2026-03-03\"],\n    [\"07-Apr-2026\", \"2026-04-07\"],\n    [\"03-Apr-26\", \"2026-04-03\"],\n    [\"08 OCT 26\", \"2026-10-08\"],\n    [\"25 SEP 26\", \"2026-09-25\"],\n    [\"12-OCT-26\", \"2026-10-12\"],\n    [\"2026-09-22\", \"2026-09-22\"],\n    [\"22/09/2026\", \"2026-09-22\"],\n    [\"[number]\", \"2026-09-22\"],\n    [\"22.09.26\", \"2026-09-22\"],\n    [\"Sep 22, 2026\", \"2026-09-22\"],\n    [\"September 22 2026\", \"2026-09-22\"],\n  ])(\"%s → %s\", (text, expected) => {\n    expect(parseDate(text)).toBe(expected);\n  });\n\n  it.each([null, \"\", \"-\", \"Apr 2026\", \"31-Feb-2026\", \"32/01/2026\", \"22/13/2026\", \"hello\"])(\n    \"%s → null\",\n    (text) => {\n      expect(parseDate(text)).toBeNull();\n    },\n  );\n});\n\ndescribe(\"parseMonth\", () => {\n  it.each([\n    [\"MAR 2026\", \"2026-03\"],\n    [\"Apr-26\", \"2026-04\"],\n    [\"SEP 26\", \"2026-09\"],\n    [\"Sep25\", \"2025-09\"],\n    [\"Mar26\", \"2026-03\"],\n    [\"03/26\", \"2026-03\"],\n    [\"03/2026\", \"2026-03\"],\n    [\"2026-03\", \"2026-03\"],\n    [\"September 2026\", \"2026-09\"],\n    [\"Feb-26\", \"2026-02\"],\n  ])(\"%s → %s\", (text, expected) => {\n    expect(parseMonth(text)).toBe(expected);\n  });\n\n  it.each([null, \"\", \"13/26\", \"Foo 2026\", \"2026\"])(\"%s → null\", (text) => {\n    expect(parseMonth(text)).toBeNull();\n  });\n});\n"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/normalise.test.ts (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Now the schemas (model output, normalised bill, Level 1).

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/schema.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/schema.ts",
  "content": "/**\n * Data shapes for the pipeline (records 001 and 005).\n *\n * 1. `RawExtraction`: what the vision model returns (strict structured output).\n *    Every printed value is a **string copied as printed** (\"Rs. 3,430\", \"38209CR\",\n *    \"21st Apr 2026\"), so the model never converts or recalculates; code does the\n *    conversion in `normalise.ts`. `null` means not printed, blank, covered or unreadable.\n * 2. `Bill`: the normalised internal record (numbers, ISO dates), used by checks,\n *    Level 2 calculators and the UI. Wider than Level 1.\n * 3. `Level1`: the exact object written to `level1.csv`.\n *\n * Strict structured outputs require every key to be present, so optional values\n * are `nullable()`, never `optional()`.\n */\nimport { z } from \"zod\";\n\nexport const PROVIDERS = [\"KE\", \"LESCO\", \"IESCO\"] as const;\nexport const CHARGE_TYPES = [\n  \"energy\",\n  \"fixed\",\n  \"fpa\",\n  \"quarterly_adjustment\",\n  \"surcharge\",\n  \"meter_rent\",\n  \"subsidy\",\n  \"other\",\n] as const;\nexport const TAX_TYPES = [\"gst\", \"electricity_duty\", \"income_tax\", \"municipal_tax\", \"other_tax\"] as const;\nexport const REGISTER_DIRECTIONS = [\"import\", \"export\", \"net\"] as const;\nexport const REGISTER_BANDS = [\"off_peak\", \"peak\", \"total\"] as const;\nexport const NET_METERING_EVIDENCE = [\n  \"net_metering_text\", // \"NET METERING CONNECTION\" or similar printed text\n  \"customer_type_nm\", // KE customer type \"NM\"\n  \"net_metering_benefit_line\", // a \"Net Metering Benefit\" credit line\n  \"export_register\", // a register or block labelled export / EXP\n  \"negative_history_units\", // negative units in the bill history\n  \"other\",\n] as const;\n\nexport type Provider = (typeof PROVIDERS)[number];\nexport type ChargeType = (typeof CHARGE_TYPES)[number];\nexport type TaxType = (typeof TAX_TYPES)[number];\n\n/** A printed value, copied as text. */\nconst printed = z.string().nullable();\n\n// ---------------------------------------------------------------------------\n// 1. Model output\n// ---------------------------------------------------------------------------\n\nexport const RawLineItem = z.object({\n  label: z.string().describe(\"The line's label as printed, translated to English if in Urdu\"),\n  amount: printed.describe(\"The amount as printed, including any sign or CR suffix\"),\n});\n\nexport const RawCharge = RawLineItem.extend({ type: z.enum(CHARGE_TYPES) });\nexport const RawTax = RawLineItem.extend({ type: z.enum(TAX_TYPES) });\n\nexport const RawHistoryMonth = z.object({\n  month: z.string().describe(\"Month as printed, e.g. 'Sep25', '03/26', 'Apr'\"),\n  year: printed.describe(\"Year printed for this column/group if the month lacks one, e.g. '2025'\"),\n  units: printed,\n  billed_amount: printed,\n  payment: printed,\n  status: printed.describe(\"Status code printed next to the month, e.g. 'EX', 'SS'\"),\n});\n\nexport const RawRegister = z.object({\n  direction: z.enum(REGISTER_DIRECTIONS),\n  band: z.enum(REGISTER_BANDS),\n  label: printed.describe(\"Row label as printed, or null if the row is unlabelled\"),\n  previous: printed,\n  present: printed,\n  units: printed,\n  inferred: z.boolean().describe(\"True if direction/band were inferred from row order, not a label\"),\n});\n\nexport const RawExtraction = z.object({\n  provider: z.enum(PROVIDERS),\n  tariff: printed,\n  sanctioned_load_kw: printed,\n  bill_month: printed,\n  reading_date: printed,\n  issue_date: printed,\n  due_date: printed,\n  previous_reading: printed,\n  current_reading: printed,\n  units_consumed: printed,\n  charges: z.array(RawCharge),\n  total_charges: printed,\n  taxes: z.array(RawTax),\n  total_taxes: printed,\n  current_bill: printed,\n  arrears: printed,\n  payable_within_due_date: printed,\n  late_payable_amounts: z\n    .array(RawLineItem)\n    .describe(\"Every amount payable after the due date that is p
… [3992 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/schema.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Bash: Create test fixtures folder</summary>

```
{
  "command": "mkdir -p ~/code/app-challenge-01/source/lib/fixtures",
  "description": "Create test fixtures folder"
}
```

</details>

<details><summary>Result</summary>

```
(Bash completed with no output)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/fixtures/raw-kesc-0008.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/fixtures/raw-kesc-0008.ts",
  "content": "/**\n * A model-style raw extraction of training bill KESC_0008 (values as printed),\n * used to test normalisation and Level 1 projection. The Level 1 values match the\n * participant guide's worked example (§5.5, §6.2). No personal identifiers.\n */\nimport type { RawExtraction } from \"../schema\";\n\nexport const rawKesc0008: RawExtraction = {\n  provider: \"KE\",\n  tariff: \"A1-R\",\n  sanctioned_load_kw: \"3\",\n  bill_month: \"Apr-26\",\n  reading_date: \"03-Apr-26\",\n  issue_date: \"07-Apr-2026\",\n  due_date: \"21st Apr 2026\",\n  previous_reading: \"8819\",\n  current_reading: \"8970\",\n  units_consumed: \"151\",\n  charges: [\n    { label: \"Fixed Charges\", type: \"fixed\", amount: \"900.00\" },\n    { label: \"Variable Upto 100 Units (Protected)\", type: \"energy\", amount: \"1,054.00\" },\n    { label: \"Variable Upto 200 Units (Protected)\", type: \"energy\", amount: \"663.51\" },\n    { label: \"Uniform Quarterly Adjustment\", type: \"quarterly_adjustment\", amount: \"52.91\" },\n    { label: \"FCA :Feb-26\", type: \"fpa\", amount: \"125.27\" },\n    { label: \"Additional Surcharge (PHL)\", type: \"surcharge\", amount: \"64.93\" },\n  ],\n  total_charges: \"2,860.62\",\n  taxes: [\n    { label: \"Electricity Duty\", type: \"electricity_duty\", amount: \"29.41\" },\n    { label: \"Sales Tax u/s 3(1)*\", type: \"gst\", amount: \"520.21\" },\n    { label: \"MUCT (KMC)\", type: \"municipal_tax\", amount: \"20.00\" },\n  ],\n  total_taxes: \"569.62\",\n  current_bill: \"3,430.24\",\n  arrears: \"-0.53\",\n  payable_within_due_date: \"3,430\",\n  late_payable_amounts: [\n    { label: \"Amount Payable from 22-Apr - 24-Apr with 5% LPS\", amount: \"3,574\" },\n    { label: \"Amount Payable after 24-Apr-26 with 10% LPS\", amount: \"3,716\" },\n  ],\n  late_payment_surcharges: [\n    { label: \"Late Payment Surcharge (5%)\", amount: \"143.03\" },\n    { label: \"Late Payment Surcharge (10%)\", amount: \"286.06\" },\n  ],\n  fpa: { amount: \"125.27\", month: \"Feb-26\" },\n  history: [\n    // 13-month usage chart (units only)\n    { month: \"Apr\", year: \"2025\", units: \"141\", billed_amount: null, payment: null, status: null },\n    { month: \"May\", year: \"2025\", units: \"138\", billed_amount: null, payment: null, status: null },\n    { month: \"Jun\", year: \"2025\", units: \"197\", billed_amount: null, payment: null, status: null },\n    { month: \"Jul\", year: \"2025\", units: \"239\", billed_amount: null, payment: null, status: null },\n    { month: \"Aug\", year: \"2025\", units: \"203\", billed_amount: null, payment: null, status: null },\n    { month: \"Sep\", year: \"2025\", units: \"176\", billed_amount: null, payment: null, status: null },\n    { month: \"Oct\", year: \"2025\", units: \"173\", billed_amount: null, payment: null, status: null },\n    { month: \"Nov\", year: \"2025\", units: \"187\", billed_amount: null, payment: null, status: null },\n    { month: \"Dec\", year: \"2025\", units: \"124\", billed_amount: null, payment: null, status: null },\n    { month: \"Jan\", year: \"2026\", units: \"96\", billed_amount: null, payment: null, status: null },\n    { month: \"Feb\", year: \"2026\", units: \"88\", billed_amount: null, payment: null, status: null },\n    { month: \"Mar\", year: \"2026\", units: \"115\", billed_amount: null, payment: null, status: null },\n    { month: \"Apr\", year: \"2026\", units: \"151\", billed_amount: null, payment: null, status: null },\n    // Billing & payment table (amounts only)\n    { month: \"03/26\", year: null, units: null, billed_amount: \"2,577.31\", payment: \"2577.00\", status: null },\n    { month: \"02/26\", year: null, units: null, billed_amount: \"2,782.51\", payment: \"2783.00\", status: null },\n    { month: \"01/26\", year: null, units: null, billed_amount: \"2,780.55\", payment: \"2780.00\", status: null },\n  ],\n  registers: [\n    { direction: \"import
… [1209 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/fixtures/raw-kesc-0008.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/bill.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/bill.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { normaliseExtraction } from \"./bill\";\nimport { rawKesc0008 } from \"./fixtures/raw-kesc-0008\";\nimport { Bill, type RawExtraction } from \"./schema\";\n\nconst raw = (overrides: Partial<RawExtraction> = {}): RawExtraction => ({\n  ...structuredClone(rawKesc0008),\n  ...overrides,\n});\n\ndescribe(\"normaliseExtraction\", () => {\n  it(\"produces a valid Bill from a full extraction\", () => {\n    const bill = normaliseExtraction(raw());\n    expect(() => Bill.parse(bill)).not.toThrow();\n    expect(bill.bill_month).toBe(\"2026-04\");\n    expect(bill.due_date).toBe(\"2026-04-21\");\n    expect(bill.arrears).toBe(-0.53);\n    expect(bill.fpa).toEqual({ amount: 125.27, month: \"2026-02\", month_text: \"Feb-26\" });\n    expect(bill.net_metered).toBe(false);\n  });\n\n  it(\"keeps the tariff exactly as printed, trimmed, and null when blank\", () => {\n    expect(normaliseExtraction(raw({ tariff: \" A-1a(01) \" })).tariff).toBe(\"A-1a(01)\");\n    expect(normaliseExtraction(raw({ tariff: \"  \" })).tariff).toBeNull();\n  });\n\n  it(\"skips blank, unreadable and zero charge and tax lines, keeping repeats\", () => {\n    const bill = normaliseExtraction(\n      raw({\n        charges: [\n          { label: \"Energy 1\", type: \"energy\", amount: \"100\" },\n          { label: \"Energy 2\", type: \"energy\", amount: \"200\" },\n          { label: \"Meter rent\", type: \"meter_rent\", amount: \"0\" },\n          { label: \"Blank\", type: \"other\", amount: null },\n          { label: \"Dash\", type: \"other\", amount: \"-\" },\n        ],\n        taxes: [\n          { label: \"GST\", type: \"gst\", amount: \"18.00\" },\n          { label: \"TV fee\", type: \"other_tax\", amount: \"0.00\" },\n        ],\n      }),\n    );\n    expect(bill.charges.map((c) => [c.type, c.amount])).toEqual([\n      [\"energy\", 100],\n      [\"energy\", 200],\n    ]);\n    expect(bill.taxes.map((t) => [t.type, t.amount])).toEqual([[\"gst\", 18]]);\n  });\n\n  it(\"records subsidies and CR credits as negative\", () => {\n    const bill = normaliseExtraction(\n      raw({\n        charges: [\n          { label: \"Subsidies\", type: \"subsidy\", amount: \"3332\" },\n          { label: \"Govt relief\", type: \"subsidy\", amount: \"-50\" },\n          { label: \"Net Metering Benefit\", type: \"other\", amount: \"38209CR\" },\n        ],\n      }),\n    );\n    expect(bill.charges.map((c) => c.amount)).toEqual([-3332, -50, -38209]);\n  });\n\n  it(\"parses late amounts and surcharges\", () => {\n    const bill = normaliseExtraction(raw());\n    expect(bill.late_payable_amounts.map((l) => l.amount)).toEqual([3574, 3716]);\n    expect(bill.late_payment_surcharges.map((l) => l.amount)).toEqual([143.03, 286.06]);\n  });\n\n  it(\"merges history rows for the same month and sorts oldest first\", () => {\n    const bill = normaliseExtraction(raw());\n    expect(bill.history).toHaveLength(13);\n    expect(bill.history[0]).toMatchObject({ month: \"2025-04\", units: 141, billed_amount: null });\n    const mar = bill.history.find((h) => h.month === \"2026-03\");\n    expect(mar).toMatchObject({ units: 115, billed_amount: 2577.31, payment: 2577 });\n    expect(bill.history.at(-1)).toMatchObject({ month: \"2026-04\", units: 151 });\n  });\n\n  it(\"keeps negative history values and status codes\", () => {\n    const bill = normaliseExtraction(\n      raw({\n        history: [\n          { month: \"Jun26\", year: null, units: \"-812\", billed_amount: \"-15,230\", payment: null, status: \"SS\" },\n        ],\n      }),\n    );\n    expect(bill.history).toEqual([\n      { month: \"2026-06\", month_text: \"Jun26\", units: -812, billed_amount: -15230, payment: null, status: \"SS\" },\n    ]);\n  });\n\n  it(\"keeps history rows whose month can't be parsed, after the dated ones\", () => {\n    const bill = normaliseExtraction(\n      raw
… [1690 more characters truncated]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level1.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level1.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { normaliseExtraction } from \"./bill\";\nimport { level1Kesc0008, rawKesc0008 } from \"./fixtures/raw-kesc-0008\";\nimport { projectLevel1, toLevel1Json } from \"./level1\";\nimport { LEVEL1_KEYS, type Bill, type RawExtraction } from \"./schema\";\n\nconst bill = (overrides: Partial<RawExtraction> = {}): Bill =>\n  normaliseExtraction({ ...structuredClone(rawKesc0008), ...overrides });\n\ndescribe(\"projectLevel1\", () => {\n  it(\"matches the guide's KESC_0008 example\", () => {\n    expect(projectLevel1(bill())).toEqual(level1Kesc0008);\n  });\n\n  it(\"has every field, in the guide's order\", () => {\n    expect(Object.keys(projectLevel1(bill()))).toEqual(LEVEL1_KEYS);\n  });\n\n  it(\"keeps every field present as null when unavailable\", () => {\n    const empty = bill({\n      tariff: null,\n      sanctioned_load_kw: null,\n      bill_month: null,\n      reading_date: null,\n      issue_date: null,\n      due_date: null,\n      previous_reading: null,\n      current_reading: null,\n      units_consumed: null,\n      charges: [],\n      total_charges: null,\n      taxes: [],\n      total_taxes: null,\n      current_bill: null,\n      arrears: null,\n      payable_within_due_date: null,\n      late_payable_amounts: [],\n    });\n    const out = projectLevel1(empty);\n    expect(Object.keys(out)).toEqual(LEVEL1_KEYS);\n    expect(out.charges).toEqual([]);\n    expect(out.taxes).toEqual([]);\n    expect(out.payable_after_due_date).toBeNull();\n    expect(JSON.parse(toLevel1Json(empty))).toEqual(out);\n  });\n\n  it(\"uses the highest late amount for payable_after_due_date\", () => {\n    const out = projectLevel1(\n      bill({\n        late_payable_amounts: [\n          { label: \"After 12-OCT-26\", amount: \"3812\" },\n          { label: \"Till 12-OCT-26\", amount: \"3674\" },\n          { label: \"blank\", amount: null },\n        ],\n      }),\n    );\n    expect(out.payable_after_due_date).toBe(3812);\n  });\n\n  it(\"drops labels from charges and taxes\", () => {\n    const out = projectLevel1(bill());\n    expect(out.charges[0]).toEqual({ type: \"fixed\", amount: 900 });\n    expect(out.taxes[0]).toEqual({ type: \"electricity_duty\", amount: 29.41 });\n  });\n\n  it(\"nulls the readings on multi-register bills but keeps printed units\", () => {\n    const out = projectLevel1(\n      bill({\n        registers: [\n          { direction: \"import\", band: \"off_peak\", label: \"Energy Off Peak\", previous: \"1\", present: \"761\", units: \"760.44\", inferred: false },\n          { direction: \"import\", band: \"peak\", label: \"Energy Peak\", previous: \"1\", present: \"141\", units: \"140.50\", inferred: false },\n        ],\n        units_consumed: \"901\",\n      }),\n    );\n    expect(out.previous_reading).toBeNull();\n    expect(out.current_reading).toBeNull();\n    expect(out.units_consumed).toBe(901);\n  });\n\n  it(\"nulls the readings when the meter was changed\", () => {\n    const out = projectLevel1(bill({ meter_change: { detected: true, mco_date: null } }));\n    expect(out.previous_reading).toBeNull();\n    expect(out.current_reading).toBeNull();\n  });\n\n  it(\"keeps units_consumed null when blank, never computing it from readings\", () => {\n    const out = projectLevel1(bill({ units_consumed: null }));\n    expect(out.units_consumed).toBeNull();\n    expect(out.previous_reading).toBe(8819);\n  });\n});\n\ndescribe(\"toLevel1Json\", () => {\n  it(\"is a single line with numbers as numbers\", () => {\n    const json = toLevel1Json(bill());\n    expect(json).not.toMatch(/\\n/);\n    expect(json).toMatch(/^\\{\"provider\":\"KE\",\"tariff\":\"A1-R\",\"sanctioned_load_kw\":3,/);\n    expect(json).toContain('\"arrears\":-0.53');\n  });\n});\n"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/bill.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level1.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/csv.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/csv.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { fillLevel1, fillLevel2, parseCsv, validateLevel1Csv, validateLevel2Csv } from \"./csv\";\nimport { level1Kesc0008 } from \"./fixtures/raw-kesc-0008\";\n\nconst L1_TEMPLATE = \"bill_id,json\\nKESC_0008,\\nIESCO_0004,\\n\";\nconst L2_TEMPLATE = [\n  \"bill_id,question_id,question,answer\",\n  \"KESC_0008,Q1,How much of my bill is taxes?,\",\n  'KESC_0008,Q2,\"How much fuel adjustment (FPA or FCA), and for which month?\",',\n  \"IESCO_0004,Q1,How much of my bill is taxes?,\",\n  \"\",\n].join(\"\\n\");\n\nconst json1 = JSON.stringify(level1Kesc0008);\nconst json2 = JSON.stringify({ ...level1Kesc0008, provider: \"IESCO\", tariff: 'A-1a(01) \"x\"' });\n\ndescribe(\"fillLevel1\", () => {\n  const out = fillLevel1(L1_TEMPLATE, { KESC_0008: json1, IESCO_0004: json2 });\n\n  it(\"keeps the header and template row order\", () => {\n    const { columns, rows } = parseCsv(out);\n    expect(columns).toEqual([\"bill_id\", \"json\"]);\n    expect(rows.map((r) => r.bill_id)).toEqual([\"KESC_0008\", \"IESCO_0004\"]);\n  });\n\n  it(\"doubles quotation marks inside the quoted cell, one line per row\", () => {\n    const lines = out.trimEnd().split(\"\\n\");\n    expect(lines).toHaveLength(3);\n    expect(lines[1]).toBe(`KESC_0008,\"${json1.replaceAll('\"', '\"\"')}\"`);\n    expect(lines[1].startsWith('KESC_0008,\"{\"\"provider\"\":\"\"KE\"\",\"\"tariff\"\":\"\"A1-R\"\",')).toBe(true);\n  });\n\n  it(\"round-trips the JSON exactly\", () => {\n    const { rows } = parseCsv(out);\n    expect(rows[0].json).toBe(json1);\n    expect(JSON.parse(rows[1].json).tariff).toBe('A-1a(01) \"x\"');\n  });\n\n  it(\"refuses to leave a cell empty\", () => {\n    expect(() => fillLevel1(L1_TEMPLATE, { KESC_0008: json1 })).toThrow(/IESCO_0004/);\n    expect(() => fillLevel1(L1_TEMPLATE, { KESC_0008: json1, IESCO_0004: \" \" })).toThrow(/IESCO_0004/);\n  });\n\n  it(\"refuses multi-line JSON\", () => {\n    expect(() =>\n      fillLevel1(L1_TEMPLATE, { KESC_0008: JSON.stringify(level1Kesc0008, null, 2), IESCO_0004: json2 }),\n    ).toThrow(/single line/);\n  });\n\n  it(\"validates as a correct Level 1 file\", () => {\n    expect(validateLevel1Csv(out, L1_TEMPLATE)).toEqual([]);\n  });\n});\n\ndescribe(\"fillLevel2\", () => {\n  const answers: Record<string, string> = {\n    \"KESC_0008/Q1\": \"Taxes total PKR 569.62, about 16.6%.\",\n    \"KESC_0008/Q2\": 'PKR 125.27 for Feb 2026, shown as \"FCA\".',\n    \"IESCO_0004/Q1\": \"Taxes are PKR 498.\\nLine two, in Urdu: بجلی\",\n  };\n  const out = fillLevel2(L2_TEMPLATE, (row) => answers[`${row.bill_id}/${row.question_id}`]);\n\n  it(\"keeps bill_id, question_id and question unchanged and fills answers\", () => {\n    const { columns, rows } = parseCsv(out);\n    const template = parseCsv(L2_TEMPLATE).rows;\n    expect(columns).toEqual([\"bill_id\", \"question_id\", \"question\", \"answer\"]);\n    expect(rows.map(({ answer, ...rest }) => rest)).toEqual(template.map(({ answer, ...rest }) => rest));\n    expect(rows.map((r) => r.answer)).toEqual(Object.values(answers));\n  });\n\n  it(\"round-trips UTF-8, quotes and commas\", () => {\n    expect(parseCsv(out).rows[2].answer).toContain(\"بجلی\");\n    expect(out).toContain('\"PKR 125.27 for Feb 2026, shown as \"\"FCA\"\".\"');\n  });\n\n  it(\"refuses empty answers\", () => {\n    expect(() => fillLevel2(L2_TEMPLATE, () => \"\")).toThrow(/KESC_0008\\/Q1/);\n  });\n\n  it(\"validates as a correct Level 2 file\", () => {\n    expect(validateLevel2Csv(out, L2_TEMPLATE)).toEqual([]);\n  });\n});\n\ndescribe(\"validators\", () => {\n  it(\"report row-order, empty-cell and JSON problems\", () => {\n    const swapped = \"bill_id,json\\nIESCO_0004,{}\\nKESC_0008,\\n\";\n    const problems = validateLevel1Csv(swapped, L1_TEMPLATE);\n    expect(problems.join(\"\\n\")).toMatch(/row 1.*IESCO_0004.*KESC_0008/);\n    expect(problems.join(\"\\n\"
… [979 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/csv.test.ts (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Tests written. Confirming they fail (red) before implementing:

<details><summary>🔧 Bash: Run tests to confirm they fail first</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && npx vitest run 2>&1 | tail -15",
  "description": "Run tests to confirm they fail first"
}
```

</details>

<details><summary>Result</summary>

```
❯ lib/normalise.test.ts:2:1
      1| import { describe, expect, it } from "vitest";
      2| import { parseAmount, parseDate, parseMonth, parseNumber } from "./nor…
       | ^
      3|
      4| describe("parseAmount", () => {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/4]⎯


 Test Files  4 failed | 1 passed (5)
      Tests  12 passed (12)
   Start at  13:39:49
   Duration  314ms (import 75%, transform 16%, worker 7%, tests 3%)
```

</details>

### 🤖 Claude

Red as expected. Now the implementations.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/normalise.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/normalise.ts",
  "content": "/**\n * Convert printed bill text to typed values (participant guide §5.2).\n * These functions only reformat: they never round, recalculate or guess.\n * Anything they can't read unambiguously becomes `null`.\n */\n\ntype Text = string | null | undefined;\n\nconst NUMBER = /^[+-]?\\d+(\\.\\d+)?$/;\n\nfunction toNumber(s: string): number | null {\n  return NUMBER.test(s) ? Number(s) : null;\n}\n\n/**\n * Amounts in PKR: `Rs. 19,964` → 19964, `38209CR` → -38209, `(1,234)` → -1234.\n * A `DR` (debit) suffix is dropped.\n */\nexport function parseAmount(text: Text): number | null {\n  if (text == null) return null;\n  let s = text.trim();\n  if (!s) return null;\n\n  let negate = false;\n  const suffix = /\\s*(cr|dr)\\.?$/i.exec(s);\n  if (suffix) {\n    negate = suffix[1].toLowerCase() === \"cr\";\n    s = s.slice(0, suffix.index);\n  }\n  const paren = /^\\((.*)\\)$/.exec(s);\n  if (paren) {\n    negate = true;\n    s = paren[1];\n  }\n  s = s.replace(/^(rs\\.?|pkr)\\s*/i, \"\").replace(/[,\\s]/g, \"\");\n\n  const n = toNumber(s);\n  if (n == null) return null;\n  return negate ? -Math.abs(n) : n;\n}\n\n/** Plain numbers such as readings, units and load: `8,970` → 8970, `3 KW` → 3. */\nexport function parseNumber(text: Text): number | null {\n  if (text == null) return null;\n  const s = text\n    .trim()\n    .replace(/\\s*(kwh|kw|units?)\\.?$/i, \"\")\n    .replace(/[,\\s]/g, \"\");\n  return s ? toNumber(s) : null;\n}\n\nconst MONTHS = [\"jan\", \"feb\", \"mar\", \"apr\", \"may\", \"jun\", \"jul\", \"aug\", \"sep\", \"oct\", \"nov\", \"dec\"];\nconst MONTH_NAMES = [\n  \"january\", \"february\", \"march\", \"april\", \"may\", \"june\",\n  \"july\", \"august\", \"september\", \"october\", \"november\", \"december\",\n];\n\n/** \"Sep\", \"SEPT\", \"September\" → 9; anything else → null. */\nfunction monthFromName(word: string): number | null {\n  const w = word.toLowerCase();\n  if (w.length < 3) return null;\n  const i = MONTH_NAMES.findIndex((name) => name.startsWith(w));\n  return i >= 0 && MONTHS[i] === w.slice(0, 3) ? i + 1 : null;\n}\n\nfunction fullYear(y: string): number {\n  return y.length === 2 ? 2000 + Number(y) : Number(y);\n}\n\nconst pad = (n: number) => String(n).padStart(2, \"0\");\n\nfunction isoDate(year: number, month: number, day: number): string | null {\n  if (month < 1 || month > 12 || day < 1) return null;\n  const d = new Date(Date.UTC(year, month - 1, day));\n  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;\n  return `${year}-${pad(month)}-${pad(day)}`;\n}\n\nfunction isoMonth(year: number, month: number | null): string | null {\n  if (month == null || month < 1 || month > 12) return null;\n  return `${year}-${pad(month)}`;\n}\n\n/**\n * Dates to `YYYY-MM-DD`. Numeric dates are read day first (Pakistani convention).\n * Two-digit years are 20xx.\n */\nexport function parseDate(text: Text): string | null {\n  if (text == null) return null;\n  const s = text.trim();\n  let m: RegExpExecArray | null;\n\n  if ((m = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(s))) {\n    return isoDate(Number(m[1]), Number(m[2]), Number(m[3]));\n  }\n  // 22nd Sep 2026 · 07-Apr-2026 · 08 OCT 26\n  if ((m = /^(\\d{1,2})(?:st|nd|rd|th)?[\\s\\-./]*([a-z]+)\\.?[\\s\\-./,]*(\\d{4}|\\d{2})$/i.exec(s))) {\n    const month = monthFromName(m[2]);\n    return month ? isoDate(fullYear(m[3]), month, Number(m[1])) : null;\n  }\n  // Sep 22, 2026 · September 22 2026\n  if ((m = /^([a-z]+)\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})$/i.exec(s))) {\n    const month = monthFromName(m[1]);\n    return month ? isoDate(fullYear(m[3]), month, Number(m[2])) : null;\n  }\n  // 22/09/2026 · [number] · 22.09.26\n  if ((m = /^(\\d{1,2})[/\\-.](\\d{1,2})[/\\-.](\\d{4}|\\d{2})$/.exec(s))) {\n    return isoDate(fullYear(m[3]), Number(m[2]), Number(m[1]));\n  }\n  return null;\n}\n\n/** Billing months to `YYYY-MM`: `
… [546 more characters truncated]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/bill.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/bill.ts",
  "content": "/**\n * Raw model extraction → normalised `Bill` (records 001, 005).\n * Reformatting and the guide's sign/skip rules only; no amount is recalculated.\n */\nimport { parseAmount, parseDate, parseMonth, parseNumber } from \"./normalise\";\nimport type { Bill, RawExtraction } from \"./schema\";\n\ntype HistoryMonth = Bill[\"history\"][number];\n\nfunction text(s: string | null): string | null {\n  const t = s?.trim();\n  return t ? t : null;\n}\n\n/** Guide §5.3: skip lines printed blank or as 0. Subsidies are recorded as negative (§5.4). */\nfunction lineItems<T extends { label: string; amount: string | null; type: string }>(items: T[]) {\n  return items.flatMap(({ amount, ...rest }) => {\n    const n = parseAmount(amount);\n    if (n == null || n === 0) return [];\n    return [{ ...rest, label: rest.label.trim(), amount: rest.type === \"subsidy\" ? -Math.abs(n) : n }];\n  });\n}\n\nfunction amounts(items: { label: string; amount: string | null }[]) {\n  return items.flatMap(({ label, amount }) => {\n    const n = parseAmount(amount);\n    return n == null ? [] : [{ label: label.trim(), amount: n }];\n  });\n}\n\n/**\n * Bills print history in up to two tables (KE: a units chart and a billing table).\n * Rows for the same month are merged, keeping the first printed value per column.\n * Sorted oldest first; rows whose month can't be read are kept at the end.\n */\nfunction history(rows: RawExtraction[\"history\"]): HistoryMonth[] {\n  const byMonth = new Map<string, HistoryMonth>();\n  const undated: HistoryMonth[] = [];\n\n  for (const row of rows) {\n    const monthText = row.year ? `${row.month} ${row.year}` : row.month;\n    const entry: HistoryMonth = {\n      month: parseMonth(monthText),\n      month_text: row.month.trim(),\n      units: parseNumber(row.units),\n      billed_amount: parseAmount(row.billed_amount),\n      payment: parseAmount(row.payment),\n      status: text(row.status),\n    };\n    if (!entry.month) {\n      undated.push(entry);\n      continue;\n    }\n    const existing = byMonth.get(entry.month);\n    if (!existing) {\n      byMonth.set(entry.month, entry);\n      continue;\n    }\n    existing.units ??= entry.units;\n    existing.billed_amount ??= entry.billed_amount;\n    existing.payment ??= entry.payment;\n    existing.status ??= entry.status;\n  }\n\n  const dated = [...byMonth.values()].sort((a, b) => a.month!.localeCompare(b.month!));\n  return [...dated, ...undated];\n}\n\nexport function normaliseExtraction(raw: RawExtraction): Bill {\n  return {\n    provider: raw.provider,\n    tariff: text(raw.tariff),\n    sanctioned_load_kw: parseNumber(raw.sanctioned_load_kw),\n    bill_month: parseMonth(raw.bill_month),\n    reading_date: parseDate(raw.reading_date),\n    issue_date: parseDate(raw.issue_date),\n    due_date: parseDate(raw.due_date),\n    previous_reading: parseNumber(raw.previous_reading),\n    current_reading: parseNumber(raw.current_reading),\n    units_consumed: parseNumber(raw.units_consumed),\n    charges: lineItems(raw.charges),\n    total_charges: parseAmount(raw.total_charges),\n    taxes: lineItems(raw.taxes),\n    total_taxes: parseAmount(raw.total_taxes),\n    current_bill: parseAmount(raw.current_bill),\n    arrears: parseAmount(raw.arrears),\n    payable_within_due_date: parseAmount(raw.payable_within_due_date),\n    late_payable_amounts: amounts(raw.late_payable_amounts),\n    late_payment_surcharges: amounts(raw.late_payment_surcharges),\n    fpa: {\n      amount: parseAmount(raw.fpa.amount),\n      month: parseMonth(raw.fpa.month),\n      month_text: text(raw.fpa.month),\n    },\n    history: history(raw.history),\n    registers: raw.registers.map((r) => ({\n      direction: r.direction,\n      band: r.band,\n      label: text(r.label),\n      previous: parseNumber(r.previous),\n      present: parseNumber(r.present),\n      units: parseNumber(r.units),\n      inferred: r.inferred,\n    })),\n
… [299 more characters truncated]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/level1.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/level1.ts",
  "content": "/**\n * Normalised `Bill` → the exact Level 1 object (guide §5.1, record 005).\n */\nimport { Level1, type Bill } from \"./schema\";\n\n/** Readings only make sense for a single register with no meter change (record 005). */\nfunction hasSingleReading(bill: Bill): boolean {\n  return bill.registers.length <= 1 && !bill.meter_change.detected;\n}\n\nexport function projectLevel1(bill: Bill): Level1 {\n  const single = hasSingleReading(bill);\n  const late = bill.late_payable_amounts.map((l) => l.amount);\n\n  // Built in the guide's key order; Level1.parse checks every field and type.\n  return Level1.parse({\n    provider: bill.provider,\n    tariff: bill.tariff,\n    sanctioned_load_kw: bill.sanctioned_load_kw,\n    bill_month: bill.bill_month,\n    reading_date: bill.reading_date,\n    issue_date: bill.issue_date,\n    due_date: bill.due_date,\n    previous_reading: single ? bill.previous_reading : null,\n    current_reading: single ? bill.current_reading : null,\n    units_consumed: bill.units_consumed,\n    charges: bill.charges.map(({ type, amount }) => ({ type, amount })),\n    total_charges: bill.total_charges,\n    taxes: bill.taxes.map(({ type, amount }) => ({ type, amount })),\n    total_taxes: bill.total_taxes,\n    current_bill: bill.current_bill,\n    arrears: bill.arrears,\n    payable_within_due_date: bill.payable_within_due_date,\n    // Guide §5.3: the highest late amount when several are shown.\n    payable_after_due_date: late.length ? Math.max(...late) : null,\n  });\n}\n\n/** One-line JSON for the `json` cell of level1.csv. */\nexport function toLevel1Json(bill: Bill): string {\n  return JSON.stringify(projectLevel1(bill));\n}\n"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/csv.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/csv.ts",
  "content": "/**\n * CSV I/O for the scored outputs (guide §8.2). Outputs are always built from the\n * supplied templates: header, row order, bill_id, question_id and question are\n * copied unchanged; only the `json` / `answer` cell is filled.\n */\nimport { parse } from \"csv-parse/sync\";\nimport { stringify } from \"csv-stringify/sync\";\nimport { Level1 } from \"./schema\";\n\nexport type CsvRow = Record<string, string>;\n\nexport function parseCsv(text: string): { columns: string[]; rows: CsvRow[] } {\n  const records: string[][] = parse(text.replace(/^﻿/, \"\"), { relax_column_count: false });\n  const [columns = [], ...data] = records;\n  const rows = data.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i] ?? \"\"])));\n  return { columns, rows };\n}\n\nfunction toCsv(columns: string[], rows: CsvRow[]): string {\n  return stringify(rows, { header: true, columns, record_delimiter: \"unix\" });\n}\n\nfunction fill(template: string, column: string, valueFor: (row: CsvRow) => string | undefined, key: (row: CsvRow) => string) {\n  const { columns, rows } = parseCsv(template);\n  if (!columns.includes(column)) throw new Error(`Template has no \"${column}\" column.`);\n  const filled = rows.map((row) => {\n    const value = valueFor(row);\n    if (value == null || !value.trim()) throw new Error(`No ${column} for ${key(row)}: cells must not be empty.`);\n    return { ...row, [column]: value };\n  });\n  return toCsv(columns, filled);\n}\n\n/** Fill level1.csv from one-line JSON strings keyed by bill_id. */\nexport function fillLevel1(template: string, jsonByBill: Record<string, string>): string {\n  for (const [id, json] of Object.entries(jsonByBill)) {\n    if (/[\\r\\n]/.test(json)) throw new Error(`JSON for ${id} must be on a single line.`);\n  }\n  return fill(template, \"json\", (row) => jsonByBill[row.bill_id], (row) => row.bill_id);\n}\n\n/** Fill level2.csv using a function that returns the answer for each template row. */\nexport function fillLevel2(template: string, answerFor: (row: CsvRow) => string | undefined): string {\n  return fill(template, \"answer\", answerFor, (row) => `${row.bill_id}/${row.question_id}`);\n}\n\nfunction compareToTemplate(output: string, template: string, fixed: string[], filled: string) {\n  const problems: string[] = [];\n  const out = parseCsv(output);\n  const tpl = parseCsv(template);\n\n  if (out.columns.join() !== tpl.columns.join()) {\n    problems.push(`columns are [${out.columns}], expected [${tpl.columns}]`);\n  }\n  if (out.rows.length !== tpl.rows.length) {\n    problems.push(`${out.rows.length} rows, expected ${tpl.rows.length} rows`);\n  }\n  out.rows.forEach((row, i) => {\n    const expected = tpl.rows[i];\n    if (expected) {\n      for (const col of fixed) {\n        if (row[col] !== expected[col]) {\n          problems.push(`row ${i + 1}: ${col} is \"${row[col]}\", expected \"${expected[col]}\"`);\n        }\n      }\n    }\n    if (!row[filled]?.trim()) problems.push(`row ${i + 1} (${row.bill_id}): ${filled} is empty`);\n  });\n  return { problems, rows: out.rows };\n}\n\n/** Problems with a level1.csv, or [] if it's valid. */\nexport function validateLevel1Csv(output: string, template: string): string[] {\n  const { problems, rows } = compareToTemplate(output, template, [\"bill_id\"], \"json\");\n  for (const row of rows) {\n    if (!row.json?.trim()) continue;\n    if (/[\\r\\n]/.test(row.json)) problems.push(`${row.bill_id}: JSON spans several lines`);\n    let value: unknown;\n    try {\n      value = JSON.parse(row.json);\n    } catch {\n      problems.push(`${row.bill_id}: invalid JSON`);\n      continue;\n    }\n    const result = Level1.safeParse(value);\n    if (!result.success) {\n      for (const issue of result.error.issues) {\n        problems.push(`${row.bill_id}: ${issue.path.join(\".\") || \"(root)\"}: ${issue.message}`);\n      }\n    }\n  }\n  return problems;\n}\n\n/** Problems w
… [244 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/normalise.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/bill.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/level1.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/csv.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Bash: Run unit tests</summary>

```
{
  "command": "npx vitest run 2>&1 | grep -E \"FAIL|✗|×|AssertionError|Expected|Received|Test Files|Tests \" | head -50",
  "description": "Run unit tests"
}
```

</details>

<details><summary>Result</summary>

```
Test Files  5 passed (5)
      Tests  120 passed (120)
```

</details>

### 🤖 Claude

All 120 pass. Now typecheck, lint, and a check that `RawExtraction` is accepted as an OpenAI strict schema.

<details><summary>🔧 Bash: Typecheck, lint, and validate strict schema</summary>

```
{
  "command": "npm run typecheck 2>&1 | tail -15 && npm run lint 2>&1 | tail -15 && cat > /private/tmp/claude-502/s/[number]/scratchpad/schema-check.ts <<'EOF'\nimport { zodTextFormat } from \"openai/helpers/zod\";\nimport { RawExtraction } from \"~/code/app-challenge-01/source/lib/schema\";\nconst f = zodTextFormat(RawExtraction, \"bill\");\nconsole.log(f.strict, JSON.stringify(f.schema).length);\nEOF\nnpx tsx /private/tmp/claude-502/s/[number]/scratchpad/schema-check.ts",
  "description": "Typecheck, lint, and validate strict schema"
}
```

</details>

<details><summary>Result</summary>

```
Exit code 1

> utility-bill-decoder@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully

> utility-bill-decoder@0.1.0 lint
> eslint


~/code/app-challenge-01/source/lib/csv.test.ts
  67:24  warning  'answer' is defined but never used          @typescript-eslint/no-unused-vars
  67:77  warning  'answer' is defined but never used          @typescript-eslint/no-unused-vars
  94:37  warning  '_omit' is assigned a value but never used  @typescript-eslint/no-unused-vars

✖ 3 problems (0 errors, 3 warnings)

node:internal/modules/cjs/loader:1476
  const err = new Error(message);
              ^

Error: Cannot find module 'openai/helpers/zod'
Require stack:
- /private/tmp/claude-502/s/[number]/scratchpad/schema-check.ts
    at node:internal/modules/cjs/loader:1476:15
    at nextResolveSimple (~/code/app-challenge-01/source/node_modules/tsx/dist/register-B1c7OH6V.cjs:23:1010)
    at ~/code/app-challenge-01/source/node_modules/tsx/dist/register-B1c7OH6V.cjs:22:4512
    at ~/code/app-challenge-01/source/node_modules/tsx/dist/register-B1c7OH6V.cjs:22:2830
    at resolveTsPaths (~/code/app-challenge-01/source/node_modules/tsx/dist/register-B1c7OH6V.cjs:23:762)
    at ~/code/app-challenge-01/source/node_modules/tsx/dist/register-B1c7OH6V.cjs:23:1203
    at j._resolveFilename (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:18825)
    at wrapResolveFilename (node:internal/modules/cjs/loader:1049:27)
    at defaultResolveImplForCJSLoading (node:internal/modules/cjs/loader:1073:10)
    at defaultResolve (node:internal/modules/cjs/loader:1124:20) {
  code: 'MODULE_NOT_FOUND',
  requireStack: [
    '/private/tmp/claude-502/s/[number]/scratchpad/schema-check.ts'
  ]
}

Node.js v24.15.0
```

</details>

### 🤖 Claude

Typecheck is clean. I'll make the strict-schema check a permanent test and fix the three lint warnings.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/schema.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/schema.test.ts",
  "content": "import { zodTextFormat } from \"openai/helpers/zod\";\nimport { describe, expect, it } from \"vitest\";\nimport { level1Kesc0008, rawKesc0008 } from \"./fixtures/raw-kesc-0008\";\nimport { Level1, LEVEL1_KEYS, RawExtraction } from \"./schema\";\n\ndescribe(\"RawExtraction\", () => {\n  it(\"is accepted as an OpenAI strict structured-output schema\", () => {\n    const format = zodTextFormat(RawExtraction, \"bill_extraction\");\n    expect(format.strict).toBe(true);\n    // Strict mode: every object lists all its keys as required and forbids extras.\n    const walk = (node: unknown): void => {\n      if (!node || typeof node !== \"object\") return;\n      const n = node as Record<string, unknown>;\n      if (n.type === \"object\" && n.properties) {\n        expect(n.additionalProperties).toBe(false);\n        expect([...(n.required as string[])].sort()).toEqual(Object.keys(n.properties as object).sort());\n      }\n      Object.values(n).forEach(walk);\n    };\n    walk(format.schema);\n  });\n\n  it(\"accepts the KESC_0008 fixture\", () => {\n    expect(RawExtraction.safeParse(rawKesc0008).success).toBe(true);\n  });\n});\n\ndescribe(\"Level1\", () => {\n  it(\"lists the guide's 18 fields in order\", () => {\n    expect(LEVEL1_KEYS).toEqual([\n      \"provider\", \"tariff\", \"sanctioned_load_kw\", \"bill_month\", \"reading_date\", \"issue_date\",\n      \"due_date\", \"previous_reading\", \"current_reading\", \"units_consumed\", \"charges\",\n      \"total_charges\", \"taxes\", \"total_taxes\", \"current_bill\", \"arrears\",\n      \"payable_within_due_date\", \"payable_after_due_date\",\n    ]);\n  });\n\n  it(\"rejects missing fields, extra fields and quoted numbers\", () => {\n    const { arrears: _arrears, ...missing } = level1Kesc0008;\n    void _arrears;\n    expect(Level1.safeParse(missing).success).toBe(false);\n    expect(Level1.safeParse({ ...level1Kesc0008, extra: 1 }).success).toBe(false);\n    expect(Level1.safeParse({ ...level1Kesc0008, current_bill: \"3430.24\" }).success).toBe(false);\n    expect(Level1.safeParse({ ...level1Kesc0008, bill_month: \"Apr-26\" }).success).toBe(false);\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Bash: Fix lint warnings, rerun tests, lint, typecheck</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/csv.test.ts'\ns=open(p).read()\ns=s.replace(\"\"\"    expect(rows.map(({ answer, ...rest }) => rest)).toEqual(template.map(({ answer, ...rest }) => rest));\"\"\",\n\"\"\"    const fixed = ({ bill_id, question_id, question }: Record<string, string>) => ({ bill_id, question_id, question });\n    expect(rows.map(fixed)).toEqual(template.map(fixed));\"\"\")\ns=s.replace(\"\"\"    const { payable_after_due_date: _omit, ...missing } = level1Kesc0008;\"\"\",\n\"\"\"    const missing: Partial<typeof level1Kesc0008> = { ...level1Kesc0008 };\n    delete missing.payable_after_due_date;\"\"\")\nopen(p,'w').write(s)\np='lib/schema.test.ts'\ns=open(p).read()\ns=s.replace(\"\"\"    const { arrears: _arrears, ...missing } = level1Kesc0008;\n    void _arrears;\"\"\",\"\"\"    const missing: Partial<typeof level1Kesc0008> = { ...level1Kesc0008 };\n    delete missing.arrears;\"\"\")\nopen(p,'w').write(s)\nEOF\nnpx vitest run 2>&1 | grep -E \"FAIL|×|Error|Test Files|Tests \" | head; npm run lint 2>&1 | tail -4; npm run typecheck 2>&1 | tail -2",
  "description": "Fix lint warnings, rerun tests, lint, typecheck"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/schema.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
Test Files  6 passed (6)
      Tests  124 passed (124)

> utility-bill-decoder@0.1.0 lint
> eslint

Generating route types...
✓ Types generated successfully
```

</details>

### 🤖 Claude

All green: 124 tests, lint and typecheck clean. A one-off check against the real templates (not committed, since `context/` is git-ignored):

<details><summary>🔧 Bash: Round-trip real templates through CSV fill and validate</summary>

```
{
  "command": "npx tsx -e '\nimport { readFileSync } from \"node:fs\";\nimport { fillLevel1, fillLevel2, validateLevel1Csv, validateLevel2Csv, parseCsv } from \"./lib/csv\";\nimport { level1Kesc0008 } from \"./lib/fixtures/raw-kesc-0008\";\nconst t1 = readFileSync(\"../context/test/csv/level1.csv\",\"utf8\"), t2 = readFileSync(\"../context/test/csv/level2.csv\",\"utf8\");\nconst ids = parseCsv(t1).rows.map(r=>r.bill_id);\nconst o1 = fillLevel1(t1, Object.fromEntries(ids.map(id=>[id, JSON.stringify(level1Kesc0008)])));\nconst o2 = fillLevel2(t2, () => \"dummy, \\\"answer\\\"\");\nconsole.log(ids.length, parseCsv(t2).rows.length, validateLevel1Csv(o1,t1), validateLevel2Csv(o2,t2));\n'",
  "description": "Round-trip real templates through CSV fill and validate"
}
```

</details>

<details><summary>Result</summary>

```
10 120 [] []
```

</details>

### 🤖 Claude

Both real templates fill and validate (10 and 120 rows). Now I'll record the design choice in record 001, update PLAN.md, and commit.

<details><summary>🔧 Bash: Get time and add note to record 001</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && date \"+%a %H:%M\" && python3 - <<'EOF'\np='source/docs/decisions/001-architecture.md'\ns=open(p).read()\ns=s.rstrip()+\"\"\"\n- The model copies every printed value as **text** (`\"Rs. 3,430\"`, `\"38209CR\"`, `\"21st Apr 2026\"`); code converts it (`lib/normalise.ts`). This keeps the model from converting or recalculating, makes the conversion testable, and turns anything ambiguous into `null`. Schemas: `lib/schema.ts` (raw model output → normalised `Bill` → `Level1`).\n\"\"\"\nopen(p,'w').write(s)\nEOF\ntail -3 source/docs/decisions/001-architecture.md",
  "description": "Get time and add note to record 001"
}
```

</details>

<details><summary>Result</summary>

```
Sat 13:41
- The internal schema is wider than the Level 1 schema. A projection step produces the exact Level 1 JSON for `level1.csv`.
- Unexpected free-form questions depend on the tool set; questions the tools cannot cover are answered with an explicit statement of what the bill does not show.
- The model copies every printed value as **text** (`"Rs. 3,430"`, `"38209CR"`, `"21st Apr 2026"`); code converts it (`lib/normalise.ts`). This keeps the model from converting or recalculating, makes the conversion testable, and turns anything ambiguous into `null`. Schemas: `lib/schema.ts` (raw model output → normalised `Bill` → `Level1`).
```

</details>

<details><summary>🔧 Bash: Update PLAN.md and commit M2</summary>

```
{
  "command": "python3 - <<'EOF'\np='PLAN.md'\ns=open(p).read()\ns=s.replace(\"| M2 | Core domain, test-first: schemas, normalisation, projection, CSV I/O | Sat 17:00 | ⬜ |\",\"| M2 | Core domain, test-first: schemas, normalisation, projection, CSV I/O | Sat 17:00 | ✅ |\")\ns=s.replace(\"## M2 — Core domain (test-first, record 006)\\n\",\"## M2 — Core domain (test-first, record 006) ✅\\n\")\nfor t in [\"Zod schemas: internal\",\"Normalisation: amounts\",\"Level 1 projection: all\",\"CSV read/write: template\"]:\n    s=s.replace(\"- [ ] \"+t,\"- [x] \"+t)\ns=s.replace(\"- [ ] Commit\\n\\n## M3\",\"- [x] Commit\\n\\n## M3\",1)\ns=s.replace(\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n\",\n\"Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\\n\\n- **Sat 13:41**: M2 done. `lib/schema.ts` (raw model output as printed text → normalised `Bill` → `Level1`), `lib/normalise.ts`, `lib/bill.ts` (skip 0/blank lines, subsidies negative, history tables merged by month), `lib/level1.ts`, `lib/csv.ts` (fill + validate from templates). 124 tests pass; real templates fill and validate (10/120 rows). Raw-as-text choice noted in record 001.\\n\",1)\nopen(p,'w').write(s)\nEOF\ngit add -A && git status --short && git commit -q -m \"M2: core domain schemas, normalisation, Level 1 projection and CSV I/O\n\nTest-first (record 006). The model returns printed values as text; code\nconverts them (record 001 note). Level 1 projection nulls readings on\nmulti-register or meter-change bills (record 005) and takes the highest\nlate amount. CSV fill/validate keeps template order and columns.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\" && git log --oneline -1",
  "description": "Update PLAN.md and commit M2"
}
```

</details>

<details><summary>Result</summary>

```
M  PLAN.md
M  source/docs/decisions/001-architecture.md
A  source/lib/bill.test.ts
A  source/lib/bill.ts
A  source/lib/csv.test.ts
A  source/lib/csv.ts
A  source/lib/fixtures/raw-kesc-0008.ts
A  source/lib/level1.test.ts
A  source/lib/level1.ts
A  source/lib/normalise.test.ts
A  source/lib/normalise.ts
A  source/lib/schema.test.ts
A  source/lib/schema.ts
6c9d0a1 M2: core domain schemas, normalisation, Level 1 projection and CSV I/O
```

</details>

### 🤖 Claude

M2 is done and committed as `6c9d0a1`, well ahead of the 17:00 target. I wrote the tests first. All 124 pass, and typecheck and lint are clean. I also filled the real test templates (10 rows for Level 1, 120 for Level 2) and they passed validation.

**What's in `source/lib/`:**
- **`schema.ts`** defines three shapes:
  - `RawExtraction`, what the model returns. A test confirms OpenAI accepts it as a strict structured-output schema.
  - `Bill`, the full internal record. It also holds the bill history, meter registers, net-metering evidence, meter change and FPA month.
  - `Level1`, the exact output object with the guide's 18 fields in order.
- **`normalise.ts`** turns printed text into numbers and ISO dates: `Rs. 19,964` → `19964`, `38209CR` → `-38209`, `22nd Sep 2026` → `2026-09-22`, `MAR 2026` → `2026-03`. Anything it can't read clearly becomes `null`.
- **`bill.ts`** applies the guide's rules:
  - Blank and 0 lines are skipped; repeated line types stay as separate entries.
  - Subsidies are made negative.
  - KE's two history tables (units chart and billing table) are merged by month.
- **`level1.ts`** sets readings to `null` on bills with several meter registers or a meter change (record 005). For `payable_after_due_date` it takes the highest printed late amount. It reproduces the guide's KESC_0008 example exactly.
- **`csv.ts`** fills and validates both CSVs from the templates. It keeps column and row order and refuses empty cells or JSON spread over several lines.

**Two choices you may want to check:**
1. **The model copies values as printed text and code converts them.** It never returns numbers itself, which stops it from converting or recalculating, and the conversion can be tested. I noted this in record 001.
2. **Subsidies are always made negative**, even when printed without a minus sign. IESCO_0004 prints "Subsidies 3332" with no sign, and the guide says subsidies are recorded as negative. Whether that line belongs in `charges` at all depends on how the extraction prompt treats IESCO's "Bill Charges Breakdown" block. I'll decide that in M3, where the golden files will show it.

Next is M3: survey the test-bill layouts (layouts only, no values), write the extraction prompt, draft golden files for the training bills and research samples, and build the eval command. The golden files will need your spot-check.

<a id="h6"></a>

### 🧑 User

does #1 mean that the model returns the values as string and the code coverts the string to numbers? if that's correct, can you explain why this is preferred?

### 🤖 Claude

Yes. The model fills every value field with the text it sees, like `"Rs. 3,430"`, `"38209CR"`, `"21st Apr 2026"` or `"Apr-26"`. Then `lib/normalise.ts` turns that text into `3430`, `-38209`, `"2026-04-21"` and `"2026-04"`. Only the provider, the charge and tax types and the yes/no flags come back already typed.

**Why I prefer it:**

1. **It matches the guide's main rule.** The guide says to extract values as printed, without recalculating, rounding or correcting. A model asked for a number has to convert as it reads, and that's where small changes creep in: it rounds `3,430.24`, drops the sign on `CR`, or "fixes" a total that doesn't add up. Asking for a copy of the text keeps its job to reading only.
2. **The conversion can be tested.** Sign conventions (`CR`, brackets, `Rs. -0.53`), Pakistani day-first dates, two-digit years and month formats like `Sep25` or `03/26` are fixed rules. In code they're covered by about 70 unit tests and behave the same every run. In a prompt they're instructions the model follows most of the time.
3. **Unclear text becomes `null`.** If the text isn't a clean number or date, for example a smudged `"3,4??"`, the code returns `null`. A model asked for a number tends to fill in something believable, and invented values count against us while a correct `null` scores.
4. **Errors are easier to trace.** With the raw text stored, a wrong value in the eval shows whether the model misread the bill or the code misconverted it. If the model returned `3430` directly, there'd be no way to tell.
5. **The second read in M4 compares better.** Two reads that print `"3,430"` and `"3430"` convert to the same number, so they only disagree when they actually read different digits.

**The costs:**
- More code and a second schema (the raw model output plus the normalised `Bill`).
- An unusual format the code doesn't cover becomes `null` even though the model read it correctly. The eval will catch these, and the fix is a new pattern plus a test.
- The model still decides what is a charge or a tax, the late-payment lines and the history rows. This approach removes conversion errors, not misreads or misclassification. The arithmetic checks and second read in M4 cover those.
