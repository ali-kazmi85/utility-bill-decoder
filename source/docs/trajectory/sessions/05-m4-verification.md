# M4 Verification

Session `68c986c4-450b-4915-91e1-d8188863fdf9`, started Sat 2026-12-05 14:09 PKT.

### 🧑 User

start M4

<details><summary>🔧 Bash: Read plan, memories and layout</summary>

```
{
  "command": "cat PLAN.md && cat ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/memory/*.md && ls source source/docs/decisions source/lib source/scripts 2>/dev/null",
  "description": "Read plan, memories and layout"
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
… [9888 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Check git state and read decision records</summary>

```
{
  "command": "git status | head -3 && git branch -a && cat source/docs/decisions/004-verification.md source/docs/decisions/005-net-metered-and-meter-change-bills.md source/docs/decisions/008-level1-layout-mapping.md",
  "description": "Check git state and read decision records"
}
```

</details>

<details><summary>Result</summary>

```
On branch main
nothing to commit, working tree clean
* main
# 004 — Extraction verification

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

Vision models rarely fail in obvious ways. They return believable but wrong numbers: a transposed digit, a value read from the wrong column, or a value invented for a field hidden by a grey box.
Scoring counts invented values against the solution, while a correct `null` scores as correct.
Some bills are photos of folded, tilted paper where amounts sit across column lines (for example on an IESCO sample, a fixed charge printed across the GST column border).

## Options considered

| Option | Pros | Cons |
|---|---|---|
| Single read, trust the model | Simplest; fastest | No way to spot misreads |
| Same model twice | Easy | Same model, same image → often the same mistake |
| Two different models | Errors less correlated | Only one provider is available; still blind to image problems |
| **Arithmetic checks + second read on an enhanced image + targeted re-reads** | Catches misreads cheaply; targets scan quality; resolves rather than just flags | Extra latency (~2× per bill); more code |

## Decision

1. **Arithmetic checks** on every extraction (nearly free):
   - charge lines sum to `total_charges`; tax lines sum to `total_taxes`
   - `current_bill` matches charges + taxes, **using provider-specific rules** (IESCO's current bill excludes the fuel adjustment, which is shown separately as "TOTAL FPA")
   - `payable_within_due_date` = current bill + arrears, where both are printed
   - `current_reading − previous_reading = units_consumed`, only for single-register bills without a meter change
   - late-payment amounts = payable + printed surcharge
2. **Second read** by the verification model (see [003](003-model-selection.md)) on an enhanced copy of the image: deskewed, sharpened, upscaled.
3. **Field-by-field comparison.** Numbers must match exactly, dates after normalisation, and charge/tax lists by type and amount.
4. **Resolving disagreements, in order:**
   1. prefer the value that passes an arithmetic check
   2. re-read the field from a zoomed crop with a narrow question
   3. otherwise return `null`
5. **Record the outcome.** Disputed fields and how they were resolved are kept with the result, shown in the UI as low-confidence markers, and summarised in the run log.

**A failed check never changes a value by itself.** It only triggers a closer look. Some checks fail legitimately: on bills with a meter c
… [9193 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read schema, extract, image, config code</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && wc -l lib/*.ts scripts/*.ts prompts/* && cat lib/schema.ts lib/extract.ts lib/image.ts lib/config.ts lib/prompts.ts",
  "description": "Read schema, extract, image, config code"
}
```

</details>

<details><summary>Result</summary>

```
134 lib/bill.test.ts
     110 lib/bill.ts
      37 lib/config.ts
     112 lib/csv.test.ts
      98 lib/csv.ts
     123 lib/eval.test.ts
     172 lib/eval.ts
      33 lib/extract.test.ts
      94 lib/extract.ts
      59 lib/image.ts
     101 lib/level1.test.ts
      42 lib/level1.ts
     103 lib/normalise.test.ts
     125 lib/normalise.ts
      83 lib/openai.test.ts
     146 lib/openai.ts
      31 lib/prompts.ts
      46 lib/schema.test.ts
     206 lib/schema.ts
     151 scripts/eval.ts
      74 prompts/extract.md
       6 prompts/README.md
    2086 total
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
// 1. Model
… [12863 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read bill, level1, eval code and prompt</summary>

```
{
  "command": "cat lib/bill.ts lib/level1.ts lib/eval.ts scripts/eval.ts prompts/extract.md && ls evals evals/* | head -50 && cat ../source/docs/decisions/003-model-selection.md | tail -40",
  "description": "Read bill, level1, eval code and prompt"
}
```

</details>

<details><summary>Result</summary>

```
<persisted-output>
Output too large (31.2KB). Full output saved to: ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/68c986c4-450b-4915-91e1-d8188863fdf9/tool-results/bkelrvzvi.txt

Preview (first 2KB):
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
...
</persisted-output>
```

</details>

<details><summary>🔧 Read: ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/68c986c4-450b-4915-91e1-d8188863fdf9/tool-results</summary>

```
{
  "file_path": "~/.claude/projects/-Users-alikazmi-code-app-challenge-01/68c986c4-450b-4915-91e1-d8188863fdf9/tool-results/bkelrvzvi.txt",
  "offset": 50
}
```

</details>

<details><summary>Result</summary>

```
50	    if (!entry.month) {
51	      undated.push(entry);
52	      continue;
53	    }
54	    const existing = byMonth.get(entry.month);
55	    if (!existing) {
56	      byMonth.set(entry.month, entry);
57	      continue;
58	    }
59	    existing.units ??= entry.units;
60	    existing.billed_amount ??= entry.billed_amount;
61	    existing.payment ??= entry.payment;
62	    existing.status ??= entry.status;
63	  }
64	
65	  const dated = [...byMonth.values()].sort((a, b) => a.month!.localeCompare(b.month!));
66	  return [...dated, ...undated];
67	}
68	
69	export function normaliseExtraction(raw: RawExtraction): Bill {
70	  return {
71	    provider: raw.provider,
72	    tariff: text(raw.tariff),
73	    sanctioned_load_kw: parseNumber(raw.sanctioned_load_kw),
74	    bill_month: parseMonth(raw.bill_month),
75	    reading_date: parseDate(raw.reading_date),
76	    issue_date: parseDate(raw.issue_date),
77	    due_date: parseDate(raw.due_date),
78	    previous_reading: parseNumber(raw.previous_reading),
79	    current_reading: parseNumber(raw.current_reading),
80	    units_consumed: parseNumber(raw.units_consumed),
81	    charges: lineItems(raw.charges),
82	    total_charges: parseAmount(raw.total_charges),
83	    taxes: lineItems(raw.taxes),
84	    total_taxes: parseAmount(raw.total_taxes),
85	    current_bill: parseAmount(raw.current_bill),
86	    arrears: parseAmount(raw.arrears),
87	    payable_within_due_date: parseAmount(raw.payable_within_due_date),
88	    late_payable_amounts: amounts(raw.late_payable_amounts),
89	    late_payment_surcharges: amounts(raw.late_payment_surcharges),
90	    fpa: {
91	      amount: parseAmount(raw.fpa.amount),
92	      month: parseMonth(raw.fpa.month),
93	      month_text: text(raw.fpa.month),
94	    },
95	    history: history(raw.history),
96	    registers: raw.registers.map((r) => ({
97	      direction: r.direction,
98	      band: r.band,
99	      label: text(r.label),
100	      previous: parseNumber(r.previous),
101	      present: parseNumber(r.present),
102	      units: parseNumber(r.units),
103	      inferred: r.inferred,
104	    })),
105	    net_metering_evidence: raw.net_metering_evidence,
106	    net_metered: raw.net_metering_evidence.length > 0,
107	    meter_change: { detected: raw.meter_change.detected, mco_date: parseDate(raw.meter_change.mco_date) },
108	    carried_forward_units: parseNumber(raw.carried_forward_units),
109	  };
110	}
111	/**
112	 * Normalised `Bill` → the exact Level 1 object (guide §5.1, record 005)
… [29622 more characters truncated]
```

</details>

### 🤖 Claude

Starting M4: I've read the plan and records 004/005/008 and the extraction code. Next I'll check cached eval extractions so the arithmetic checks are calibrated against real bills.

<details><summary>🔧 Bash: Check time, cached runs and a golden file</summary>

```
{
  "command": "date && ls .cache/eval/ && ls .cache/eval/$(ls .cache/eval | grep astra | tail -1) && cat evals/golden/KESC_0008.json | head -60 && grep -n \"AMI\\|layout\" lib/*.ts | head",
  "description": "Check time, cached runs and a golden file"
}
```

</details>

<details><summary>Result</summary>

```
Sat Dec  5 14:10:38 PKT 2026
2026-12-05-08-52_gpt-6.2-sol_high
2026-12-05-08-54_gpt-6.2-sol_high
2026-12-05-08-54_gpt-6.2-sol_original
2026-12-05-08-55_gpt-6.1-terra_high_cmp
2026-12-05-08-55_gpt-6.2-astra_high_cmp
2026-12-05-08-55_gpt-6.2-sol_high_repeat
IESCO_0004.json
IESCO_netmeter_sample_2025-05.json
KESC_0004.json
KESC_0008.json
LESCO_0005.json
LESCO_0006.json
LESCO_netmeter_sample_2024-07.json
LESCO_netmeter_sample_2026-07.json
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
```

</details>

<details><summary>🔧 Bash: Summarise cached extractions for check calibration</summary>

```
{
  "command": "D=.cache/eval/2026-12-05-08-55_gpt-6.2-astra_high_cmp; for f in $D/*.json; do node -e '\nconst e=JSON.parse(require(\"fs\").readFileSync(process.argv[1]));const b=e.bill,l=e.level1;\nconst s=a=>a.reduce((x,y)=>x+y.amount,0);\nconsole.log(process.argv[1].split(\"/\").pop(), JSON.stringify({p:l.provider,prev:b.previous_reading,cur:b.current_reading,u:l.units_consumed,regs:b.registers.length,ch:l.charges.map(c=>c.type+\":\"+c.amount).join(\",\"),sumCh:+s(l.charges).toFixed(2),tc:l.total_charges,sumTx:+s(l.taxes).toFixed(2),tt:l.total_taxes,cb:l.current_bill,arr:l.arrears,pw:l.payable_within_due_date,fpa:b.fpa.amount,late:b.late_payable_amounts.map(x=>x.amount),lps:b.late_payment_surcharges.map(x=>x.amount)}))' $f; done",
  "description": "Summarise cached extractions for check calibration"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0004.json {"p":"IESCO","prev":9301,"cur":9459,"u":158,"regs":1,"ch":"energy:6102,subsidy:-3332","sumCh":2770,"tc":2770,"sumTx":0,"tt":498,"cb":3267,"arr":0,"pw":3535,"fpa":267,"late":[3674,3812],"lps":[139,277]}
IESCO_netmeter_sample_2025-05.json {"p":"IESCO","prev":37839,"cur":37839,"u":null,"regs":4,"ch":"fixed:1000,fpa:-22.78","sumCh":977.22,"tc":977.22,"sumTx":210,"tt":210,"cb":1215,"arr":null,"pw":1187,"fpa":-28,"late":[1237,1287],"lps":[50,100]}
KESC_0004.json {"p":"KE","prev":1163.29,"cur":1923.73,"u":901,"regs":4,"ch":"fixed:3375,energy:26257.99,energy:6582.43,quarterly_adjustment:-1442.74,quarterly_adjustment:61.1,fpa:354.19,surcharge:2910.04","sumCh":38098.01,"tc":38098.01,"sumTx":7472.24,"tt":7472.24,"cb":45570.25,"arr":-91877.02,"pw":0,"fpa":354.19,"late":[0,0],"lps":[]}
KESC_0008.json {"p":"KE","prev":8819,"cur":8970,"u":151,"regs":1,"ch":"fixed:900,energy:1054,energy:663.51,quarterly_adjustment:52.91,fpa:125.27,surcharge:64.93","sumCh":2860.62,"tc":2860.62,"sumTx":569.62,"tt":569.62,"cb":3430.24,"arr":-0.53,"pw":3430,"fpa":125.27,"late":[3574,3716],"lps":[143.03,286.06]}
LESCO_0005.json {"p":"LESCO","prev":11561,"cur":12578,"u":null,"regs":4,"ch":"energy:17367.77","sumCh":17367.77,"tc":17367.77,"sumTx":0,"tt":3358.23,"cb":20726,"arr":-75496,"pw":-54770,"fpa":null,"late":[],"lps":[0,0]}
LESCO_0006.json {"p":"LESCO","prev":22238,"cur":22303,"u":65,"regs":1,"ch":"energy:3777.49","sumCh":3777.49,"tc":3777.49,"sumTx":0,"tt":1723.51,"cb":5501,"arr":39411,"pw":44912,"fpa":null,"late":[45088,45263],"lps":[176,351]}
LESCO_netmeter_sample_2024-07.json {"p":"LESCO","prev":0,"cur":909,"u":917,"regs":4,"ch":"energy:37882.71,fpa:6327.86,surcharge:2961.91,quarterly_adjustment:3011.52,fixed:366.67","sumCh":50550.67,"tc":50550.67,"sumTx":14506.33,"tt":14506.33,"cb":null,"arr":null,"pw":null,"fpa":6327.86,"late":[],"lps":[]}
LESCO_netmeter_sample_2026-07.json {"p":"LESCO","prev":10364,"cur":11577,"u":null,"regs":4,"ch":"energy:29414.37","sumCh":29414.37,"tc":29414.37,"sumTx":0,"tt":8317.63,"cb":37732,"arr":-28357,"pw":9375,"fpa":null,"late":[9832,10288],"lps":[457,913]}
```

</details>

<details><summary>🔧 Bash: Inspect fixtures, exports, openai wrapper</summary>

```
{
  "command": "ls lib/fixtures && grep -n \"^export\" lib/normalise.ts lib/openai.ts lib/csv.ts && cat lib/extract.test.ts && sed -n 1,40p lib/openai.ts && cat package.json | sed -n 1,30p && cat .env.example",
  "description": "Inspect fixtures, exports, openai wrapper"
}
```

</details>

<details><summary>Result</summary>

```
raw-kesc-0008.ts
lib/csv.ts:10:export type CsvRow = Record<string, string>;
lib/csv.ts:12:export function parseCsv(text: string): { columns: string[]; rows: CsvRow[] } {
lib/csv.ts:35:export function fillLevel1(template: string, jsonByBill: Record<string, string>): string {
lib/csv.ts:43:export function fillLevel2(template: string, answerFor: (row: CsvRow) => string | undefined): string {
lib/csv.ts:73:export function validateLevel1Csv(output: string, template: string): string[] {
lib/csv.ts:96:export function validateLevel2Csv(output: string, template: string): string[] {
lib/normalise.ts:19:export function parseAmount(text: Text): number | null {
lib/normalise.ts:43:export function parseNumber(text: Text): number | null {
lib/normalise.ts:88:export function parseDate(text: Text): string | null {
lib/normalise.ts:114:export function parseMonth(text: Text): string | null {
lib/openai.ts:23:export const DEFAULT_TIMEOUT_MS = 120_000;
lib/openai.ts:24:export const DEFAULT_MAX_RETRIES = 4;
lib/openai.ts:26:export type ModelErrorKind =
lib/openai.ts:38:export class ModelError extends Error {
lib/openai.ts:52:export function getClient(): OpenAI {
lib/openai.ts:67:export function toModelError(err: unknown, model?: string): ModelError {
lib/openai.ts:86:export interface StructuredCallOptions<S extends z.ZodType> {
lib/openai.ts:98:export interface StructuredResult<T> {
lib/openai.ts:104:export async function callStructured<S extends z.ZodType>(
lib/openai.ts:111:export async function callStructuredWithUsage<S extends z.ZodType>(
import { describe, expect, it } from "vitest";
import { providerFromFileName } from "./extract";
import { loadPrompt, parsePrompt } from "./prompts";

describe("providerFromFileName", () => {
  it.each([
    ["KESC_0008.png", "KE"],
    ["bills/LESCO_0006.png", "LESCO"],
    ["/x/y/IESCO_0004.jpg", "IESCO"],
    ["iesco_0002.jpg", "IESCO"],
    ["my-bill.png", null],
    ["KESCO.png", null],
  ])("%s → %s", (name, provider) => {
    expect(providerFromFileName(name)).toBe(provider);
  });
});

describe("prompts", () => {
  it("reads the version header and strips it from the text", () => {
    const p = parsePrompt("x", "<!-- version: 3 -->\nHello\n");
    expect(p).toEqual({ name: "x", version: "3", text: "Hello" });
  });

  it("rejects a prompt without a version header", () => {
    expect(() => parsePrompt("x", "Hello")).toThrow(/version/);
  });

  it("loads the extraction prompt from prompts/", () => {
    const p = loadPrompt("extrac
… [2191 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read structured call API and fixture</summary>

```
{
  "command": "sed -n 84,146p lib/openai.ts && head -30 lib/fixtures/raw-kesc-0008.ts && sed -n 1,20p lib/bill.test.ts",
  "description": "Read structured call API and fixture"
}
```

</details>

<details><summary>Result</summary>

```
}

export interface StructuredCallOptions<S extends z.ZodType> {
  model: string;
  schema: S;
  schemaName: string;
  instructions: string;
  input: ResponseInput;
  /** Reasoning effort for reasoning models; omitted means the model default. */
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
  timeoutMs?: number;
  client?: OpenAI;
}

export interface StructuredResult<T> {
  output: T;
  usage: { input_tokens: number; output_tokens: number } | null;
}

/** Call the Responses API with a strict structured-output schema and return the parsed object. */
export async function callStructured<S extends z.ZodType>(
  opts: StructuredCallOptions<S>,
): Promise<z.infer<S>> {
  return (await callStructuredWithUsage(opts)).output;
}

/** As `callStructured`, also returning token usage (for eval cost reporting). */
export async function callStructuredWithUsage<S extends z.ZodType>(
  opts: StructuredCallOptions<S>,
): Promise<StructuredResult<z.infer<S>>> {
  const client = opts.client ?? getClient();
  let response;
  try {
    response = await client.responses.parse(
      {
        model: opts.model,
        instructions: opts.instructions,
        input: opts.input,
        ...(opts.reasoningEffort ? { reasoning: { effort: opts.reasoningEffort } } : {}),
        text: { format: zodTextFormat(opts.schema, opts.schemaName) },
      },
      { timeout: opts.timeoutMs ?? DEFAULT_TIMEOUT_MS },
    );
  } catch (err) {
    throw toModelError(err, opts.model);
  }

  for (const item of response.output ?? []) {
    if (item.type !== "message") continue;
    for (const part of item.content) {
      if (part.type === "refusal") {
        throw new ModelError("refusal", `The model declined to answer (model ${opts.model}).`, opts.model);
      }
    }
  }
  if (response.output_parsed == null) {
    throw new ModelError("empty_output", `The model returned no structured output (model ${opts.model}).`, opts.model);
  }
  const usage = response.usage
    ? { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens }
    : null;
  return { output: response.output_parsed as z.infer<S>, usage };
}
/**
 * A model-style raw extraction of training bill KESC_0008 (values as printed),
 * used to test normalisation and Level 1 projection. The Level 1 values match the
 * participant guide's worked example (§5.5, §6.2). No personal identifiers.
 */
import type { RawExtraction } from "../schema";

export const rawKesc0008: RawExtrac
… [1742 more characters truncated]
```

</details>

### 🤖 Claude

Writing the arithmetic checks test-first, seeded with the calibrated values from the training and research bills.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/checks.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/checks.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { normaliseExtraction } from \"./bill\";\nimport { detectLayout, factsFrom, failingFields, runChecks, type CheckFacts, type CheckId } from \"./checks\";\nimport { rawKesc0008 } from \"./fixtures/raw-kesc-0008\";\nimport { projectLevel1 } from \"./level1\";\n\nconst kesc0008 = (): CheckFacts => {\n  const bill = normaliseExtraction(structuredClone(rawKesc0008));\n  return factsFrom(bill, projectLevel1(bill));\n};\n\n/** Values as extracted from the IESCO_0004 training bill (AMI layout). */\nconst iescoAmi = (over: Partial<CheckFacts> = {}): CheckFacts => ({\n  ...kesc0008(),\n  provider: \"IESCO\",\n  previous_reading: 9301,\n  current_reading: 9459,\n  units_consumed: 158,\n  charges: [\n    { type: \"energy\", amount: 6102 },\n    { type: \"subsidy\", amount: -3332 },\n  ],\n  total_charges: 2770,\n  taxes: [],\n  total_taxes: 498,\n  current_bill: 3267,\n  arrears: 0,\n  payable_within_due_date: 3535,\n  payable_after_due_date: 3812,\n  fpa_amount: 267,\n  late_payment_surcharges: [139, 277],\n  net_metered: false,\n  ...over,\n});\n\n/** Older IESCO layout (research sample, 2025): current bill excludes the FPA lines. */\nconst olderIesco = (over: Partial<CheckFacts> = {}): CheckFacts => ({\n  ...iescoAmi(),\n  previous_reading: null,\n  current_reading: null,\n  units_consumed: null,\n  charges: [\n    { type: \"fixed\", amount: 1000 },\n    { type: \"fpa\", amount: -22.78 },\n  ],\n  total_charges: 977.22,\n  taxes: [{ type: \"gst\", amount: 210 }],\n  total_taxes: 210,\n  current_bill: 1215,\n  arrears: null,\n  payable_within_due_date: 1187,\n  payable_after_due_date: 1287,\n  fpa_amount: -28,\n  late_payment_surcharges: [50, 100],\n  net_metered: true,\n  ...over,\n});\n\nconst status = (f: CheckFacts) =>\n  Object.fromEntries(runChecks(f).map((c) => [c.id, c.status])) as Record<CheckId, string>;\n\ndescribe(\"detectLayout\", () => {\n  it(\"KE bills use the KE layout\", () => expect(detectLayout(kesc0008())).toBe(\"ke\"));\n  it(\"IESCO/LESCO with only energy/subsidy lines and no tax lines is the AMI layout\", () =>\n    expect(detectLayout(iescoAmi())).toBe(\"ami\"));\n  it(\"IESCO/LESCO with itemised lines is the older layout\", () => expect(detectLayout(olderIesco())).toBe(\"older\"));\n});\n\ndescribe(\"runChecks on correct extractions\", () => {\n  it(\"KESC_0008: every check passes\", () => {\n    expect(status(kesc0008())).toEqual({\n      charges_sum: \"pass\",\n      taxes_sum: \"pass\",\n      current_bill: \"pass\",\n      payable_within: \"pass\",\n      payable_after: \"pass\",\n      readings: \"pass\",\n      dates: \"pass\",\n    });\n  });\n\n  it(\"IESCO AMI: passes with ±1 rounding and the FPA added to the grand total\", () => {\n    expect(status(iescoAmi())).toMatchObject({\n      charges_sum: \"pass\",\n      taxes_sum: \"skip\", // only a combined figure is printed\n      current_bill: \"pass\", // 2770 + 498 = 3268 vs 3267\n      payable_within: \"pass\", // 3267 + 267 + 0 = 3534 vs 3535\n      payable_after: \"pass\",\n      readings: \"pass\",\n    });\n  });\n\n  it(\"LESCO AMI without FPA: grand total = current bill + arrears\", () => {\n    const f = iescoAmi({\n      provider: \"LESCO\",\n      charges: [{ type: \"energy\", amount: 3777.49 }],\n      total_charges: 3777.49,\n      total_taxes: 1723.51,\n      current_bill: 5501,\n      arrears: 39411,\n      payable_within_due_date: 44912,\n      payable_after_due_date: 45263,\n      late_payment_surcharges: [176, 351],\n      fpa_amount: null,\n    });\n    expect(status(f)).toMatchObject({ current_bill: \"pass\", payable_within: \"pass\", payable_after: \"pass\" });\n  });\n\n  it(\"older layout: current bill may exclude the FPA; payable adds it back\", () => {\n    expect(status(olderIesco())).toMatchObject({\n      charges_sum: \"pass\",\n      taxes_sum: \"pass\",\n      current_bill: \"pass\",\n
… [2100 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/checks.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/checks.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/checks.ts",
  "content": "/**\n * Arithmetic and consistency checks on an extraction (record 004, layouts from record 008).\n *\n * A failed check never changes a value by itself: it flags the fields involved so\n * reconciliation can prefer a value that passes, or look closer. Checks whose inputs\n * are missing are skipped. Amounts are compared with a ±1 tolerance because bills\n * round the totals they print.\n *\n * Rules calibrated on the training bills and research samples:\n * - KE:    charges + taxes = current bill; payable = current bill + previous dues.\n * - AMI:   Net Electricity Charges + Taxes = Current Bill;\n *          Grand Total = Current Bill + Total FPA + Arrears.\n * - Older: as AMI, but the current bill may exclude the FPA (IESCO 2025 sample:\n *          977.22 + 210 = 1,215 − 28).\n * - All:   highest late amount = payable + the matching (highest) surcharge.\n */\nimport type { Bill, Level1 } from \"./schema\";\n\nexport type Layout = \"ke\" | \"ami\" | \"older\";\n\nexport type CheckId =\n  | \"charges_sum\"\n  | \"taxes_sum\"\n  | \"current_bill\"\n  | \"payable_within\"\n  | \"payable_after\"\n  | \"readings\"\n  | \"dates\";\n\nexport type Level1Field = keyof Level1;\n\nexport interface CheckResult {\n  id: CheckId;\n  /** The Level 1 fields the check depends on. */\n  fields: Level1Field[];\n  status: \"pass\" | \"fail\" | \"skip\";\n  detail: string;\n}\n\n/** Level 1 values plus the internal values some checks need. */\nexport interface CheckFacts extends Level1 {\n  fpa_amount: number | null;\n  late_payment_surcharges: number[];\n  net_metered: boolean;\n}\n\nexport function factsFrom(bill: Bill, level1: Level1): CheckFacts {\n  return {\n    ...level1,\n    fpa_amount: bill.fpa.amount,\n    late_payment_surcharges: bill.late_payment_surcharges.map((s) => s.amount),\n    net_metered: bill.net_metered,\n  };\n}\n\nexport function detectLayout(f: Pick<CheckFacts, \"provider\" | \"charges\" | \"taxes\">): Layout {\n  if (f.provider === \"KE\") return \"ke\";\n  const amiTypes = f.charges.every((c) => c.type === \"energy\" || c.type === \"subsidy\");\n  return f.taxes.length === 0 && amiTypes ? \"ami\" : \"older\";\n}\n\nconst TOL = 1.005;\nconst near = (a: number, b: number) => Math.abs(a - b) <= TOL;\nconst sum = (xs: { amount: number }[]) => xs.reduce((s, x) => s + x.amount, 0);\nconst fmt = (n: number) => String(Math.round(n * 100) / 100);\nconst present = (...xs: unknown[]) => xs.every((x) => x !== null && x !== undefined);\n\ntype Outcome = Pick<CheckResult, \"status\" | \"detail\">;\nconst skip = (detail: string): Outcome => ({ status: \"skip\", detail });\n\n/** Pass if `actual` matches any of the candidate formulas. */\nfunction oneOf(actual: number, candidates: [string, number][]): Outcome {\n  const hit = candidates.find(([, v]) => near(v, actual));\n  if (hit) return { status: \"pass\", detail: `${hit[0]} = ${fmt(hit[1])} ≈ ${fmt(actual)}` };\n  return {\n    status: \"fail\",\n    detail: `${fmt(actual)} matches none of: ${candidates.map(([n, v]) => `${n} = ${fmt(v)}`).join(\"; \")}`,\n  };\n}\n\nfunction monthIndex(iso: string): number {\n  const [y, m] = iso.split(\"-\").map(Number);\n  return y * 12 + m - 1;\n}\n\nconst CHECKS: { id: CheckId; fields: Level1Field[]; run: (f: CheckFacts, layout: Layout) => Outcome }[] = [\n  {\n    id: \"charges_sum\",\n    fields: [\"charges\", \"total_charges\"],\n    run: (f) =>\n      f.charges.length === 0 || f.total_charges === null\n        ? skip(\"no charge lines or no total\")\n        : oneOf(f.total_charges, [[\"sum of charge lines\", sum(f.charges)]]),\n  },\n  {\n    id: \"taxes_sum\",\n    fields: [\"taxes\", \"total_taxes\"],\n    run: (f) =>\n      f.taxes.length === 0 || f.total_taxes === null\n        ? skip(\"no tax lines or no total\")\n        : oneOf(f.total_taxes, [[\"sum of tax lines\", sum(f.taxes)]]),\n  },\n  {\n    id: \"current_bill\",\n    fields: [\"total_charges\", 
… [3767 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Run checks tests</summary>

```
{
  "command": "npx vitest run lib/checks.test.ts 2>&1 | tail -30",
  "description": "Run checks tests"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/checks.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
RUN  v5.1.2 ~/code/app-challenge-01/source


 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  14:12:34
   Duration  283ms (import 52%, transform 31%, tests 15%, worker 2%)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/image.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/image.test.ts",
  "content": "import sharp from \"sharp\";\nimport { describe, expect, it } from \"vitest\";\nimport { enhanceImage, estimateSkew, zoomTiles } from \"./image\";\n\n/** A white page with dark horizontal \"text lines\", like a scanned bill. */\nasync function page(width = 1200, height = 1600): Promise<Buffer> {\n  const lines = Array.from({ length: 40 }, (_, i) => {\n    const y = 80 + i * 36;\n    const x = 80 + (i % 3) * 40;\n    return `<rect x=\"${x}\" y=\"${y}\" width=\"${width - 2 * x}\" height=\"10\" fill=\"#222\"/>`;\n  }).join(\"\");\n  const svg = `<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"${width}\" height=\"${height}\"><rect width=\"100%\" height=\"100%\" fill=\"#fff\"/>${lines}</svg>`;\n  return sharp(Buffer.from(svg)).png().toBuffer();\n}\n\nconst rotated = async (img: Buffer, deg: number) =>\n  sharp(img).rotate(deg, { background: \"#ffffff\" }).png().toBuffer();\n\ndescribe(\"estimateSkew\", () => {\n  it(\"finds no skew on a straight page\", async () => {\n    expect(Math.abs(await estimateSkew(await page()))).toBeLessThanOrEqual(0.25);\n  });\n\n  it.each([3, -2, 1.5])(\"finds a %s° clockwise tilt\", async (deg) => {\n    const angle = await estimateSkew(await rotated(await page(), deg));\n    expect(Math.abs(angle - deg)).toBeLessThanOrEqual(0.3);\n  });\n});\n\ndescribe(\"enhanceImage\", () => {\n  it(\"straightens a tilted page and reports the correction\", async () => {\n    const out = await enhanceImage(await rotated(await page(), 3));\n    expect(Math.abs(out.deskewDegrees - 3)).toBeLessThanOrEqual(0.3);\n    expect(Math.abs(await estimateSkew(out.buffer))).toBeLessThanOrEqual(0.3);\n  });\n\n  it(\"upscales small photos so the long side is at least minLongSide\", async () => {\n    const small = await sharp(await page()).resize(600).png().toBuffer();\n    const out = await enhanceImage(small, { minLongSide: 2400 });\n    const meta = await sharp(out.buffer).metadata();\n    expect(Math.max(meta.width!, meta.height!)).toBeGreaterThanOrEqual(2390);\n  });\n\n  it(\"leaves a straight page unrotated\", async () => {\n    const out = await enhanceImage(await page());\n    expect(out.deskewDegrees).toBe(0);\n  });\n});\n\ndescribe(\"zoomTiles\", () => {\n  it(\"cuts overlapping tiles that together cover the page, each enlarged\", async () => {\n    const tiles = await zoomTiles(await page(1200, 1600), { rows: 2, cols: 2, overlap: 0.1, longSide: 1600 });\n    expect(tiles).toHaveLength(4);\n    for (const t of tiles) {\n      const meta = await sharp(t.buffer).metadata();\n      expect(Math.max(meta.width!, meta.height!)).toBe(1600);\n    }\n    expect(tiles.map((t) => t.name)).toEqual([\"top-left\", \"top-right\", \"bottom-left\", \"bottom-right\"]);\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/lib/image.ts</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/lib/image.ts",
  "old_string": "  return {\n    dataUrl: `data:image/jpeg;base64,${out.data.toString(\"base64\")}`,\n    width: out.info.width,\n    height: out.info.height,\n    bytes: out.data.length,\n  };\n}",
  "new_string": "  return {\n    dataUrl: `data:image/jpeg;base64,${out.data.toString(\"base64\")}`,\n    width: out.info.width,\n    height: out.info.height,\n    bytes: out.data.length,\n  };\n}\n\n// ---------------------------------------------------------------------------\n// Second read (record 004): an enhanced copy of the image\n// ---------------------------------------------------------------------------\n\n/**\n * Estimate the page tilt in degrees (positive = rotated clockwise) from the\n * projection profile of dark pixels: text rows line up best at the true angle.\n */\nexport async function estimateSkew(input: Buffer, maxDegrees = 8): Promise<number> {\n  const { data, info } = await sharp(input)\n    .rotate()\n    .flatten({ background: \"#ffffff\" })\n    .greyscale()\n    .resize({ width: 900, withoutEnlargement: false })\n    .normalise()\n    .raw()\n    .toBuffer({ resolveWithObject: true });\n\n  const xs: number[] = [];\n  const ys: number[] = [];\n  for (let y = 0; y < info.height; y++) {\n    for (let x = 0; x < info.width; x++) {\n      if (data[y * info.width + x] < 110) {\n        xs.push(x);\n        ys.push(y);\n      }\n    }\n  }\n  if (xs.length < 200) return 0;\n\n  const size = info.width + info.height;\n  const score = (deg: number) => {\n    const t = (deg * Math.PI) / 180;\n    const cos = Math.cos(t);\n    const sin = Math.sin(t);\n    const bins = new Float64Array(2 * size);\n    for (let i = 0; i < xs.length; i++) bins[Math.round(ys[i] * cos - xs[i] * sin) + size]++;\n    let s = 0;\n    for (const b of bins) s += b * b;\n    return s;\n  };\n\n  const search = (from: number, to: number, step: number) => {\n    let best = 0;\n    let bestScore = -1;\n    for (let d = from; d <= to + 1e-9; d += step) {\n      const s = score(d);\n      if (s > bestScore) [best, bestScore] = [d, s];\n    }\n    return best;\n  };\n  const coarse = search(-maxDegrees, maxDegrees, 0.5);\n  return Math.round(search(coarse - 0.5, coarse + 0.5, 0.1) * 10) / 10;\n}\n\nexport interface EnhancedImage {\n  buffer: Buffer;\n  /** Clockwise tilt that was corrected (0 if none). */\n  deskewDegrees: number;\n}\n\n/** Deskew, stretch contrast, sharpen and upscale. Pixels change; printed values don't. */\nexport async function enhanceImage(\n  input: Buffer,\n  opts: { minLongSide?: number; minSkew?: number } = {},\n): Promise<EnhancedImage> {\n  const { minLongSide = 2400, minSkew = 0.3 } = opts;\n  let upright: Buffer;\n  try {\n    upright = await sharp(input).rotate().flatten({ background: \"#ffffff\" }).png().toBuffer();\n  } catch (err) {\n    throw new ImageError(\"The file isn't a readable image. Upload a PNG or JPEG photo or scan of the bill.\", { cause: err });\n  }\n\n  const skew = await estimateSkew(upright);\n  const deskewDegrees = Math.abs(skew) >= minSkew ? skew : 0;\n  const straight = deskewDegrees\n    ? await sharp(upright).rotate(-deskewDegrees, { background: \"#ffffff\" }).png().toBuffer()\n    : upright;\n\n  const meta = await sharp(straight).metadata();\n  const long = Math.max(meta.width!, meta.height!);\n  const scale = long < minLongSide ? minLongSide / long : 1;\n\n  const buffer = await sharp(straight)\n    .resize(Math.round(meta.width! * scale), Math.round(meta.height! * scale), { kernel: \"lanczos3\" })\n    .normalise({ lower: 1, upper: 99 })\n    .sharpen({ sigma: 1 })\n    .png()\n    .toBuffer();\n  return { buffer, deskewDegrees };\n}\n\nexport interface Tile {\n  name: string;\n  buffer: Buffer;\n}\n\n/** Overlapping crops of the page, each enlarged, for targeted re-reads of small print. */\nexport async function zoomTiles(\n  input: Buffer,\n  opts: { rows?: number; cols?: number; overlap?: number
… [1287 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Run image tests</summary>

```
{
  "command": "npx vitest run lib/image.test.ts 2>&1 | tail -30",
  "description": "Run image tests"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/image.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/lib/image.ts has been updated successfully.
```

</details>

<details><summary>Result</summary>

```
RUN  v5.1.2 ~/code/app-challenge-01/source


 Test Files  1 passed (1)
      Tests  8 passed (8)
   Start at  14:13:10
   Duration  1.21s (tests 89%, import 8%, transform 2%)
```

</details>

### 🤖 Claude

All pass. Quick sanity check of the skew estimate on the real training images:

<details><summary>🔧 Bash: Estimate skew on training and test images</summary>

```
{
  "command": "cat > /private/tmp/claude-502/s/[number]/scratchpad/skew.ts <<'EOF'\nimport { readdirSync, readFileSync } from \"node:fs\";\nimport { estimateSkew } from \"~/code/app-challenge-01/source/lib/image\";\nfor (const dir of process.argv.slice(2)) for (const f of readdirSync(dir)) {\n  const t = Date.now();\n  console.log(f, await estimateSkew(readFileSync(`${dir}/${f}`)), `${Date.now() - t}ms`);\n}\nEOF\nnpx tsx /private/tmp/claude-502/s/[number]/scratchpad/skew.ts ../context/train/bills ../context/test/bills",
  "description": "Estimate skew on training and test images"
}
```

</details>

<details><summary>Result</summary>

```
Exit code 1
node:internal/modules/run_main:107
    triggerUncaughtException(
    ^

Error: Transform failed with 1 error:
/private/tmp/claude-502/s/[number]/scratchpad/skew.ts:5:17: ERROR: Top-level await is currently not supported with the "cjs" output format
    at failureErrorWithLog (~/code/app-challenge-01/source/node_modules/esbuild/lib/main.js:1752:15)
    at ~/code/app-challenge-01/source/node_modules/esbuild/lib/main.js:1019:50
    at responseCallbacks.<computed> (~/code/app-challenge-01/source/node_modules/esbuild/lib/main.js:886:9)
    at handleIncomingPacket (~/code/app-challenge-01/source/node_modules/esbuild/lib/main.js:941:12)
    at Socket.readFromStdout (~/code/app-challenge-01/source/node_modules/esbuild/lib/main.js:864:7)
    at Socket.emit (node:events:509:28)
    at addChunk (node:internal/streams/readable:563:12)
    at readableAddChunkPushByteMode (node:internal/streams/readable:514:3)
    at Readable.push (node:internal/streams/readable:394:5)
    at Pipe.onStreamRead (node:internal/stream_base_commons:189:23) {
  name: 'TransformError'
}

Node.js v24.15.0
```

</details>

<details><summary>🔧 Bash: Estimate skew on training and test images</summary>

```
{
  "command": "S=/private/tmp/claude-502/s/[number]/scratchpad; mv $S/skew.ts $S/skew.mts && npx tsx $S/skew.mts ../context/train/bills ../context/test/bills",
  "description": "Estimate skew on training and test images"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0004.jpg -0 59ms
KESC_0004.png -0 90ms
KESC_0008.png -0 90ms
LESCO_0005.png -0 72ms
LESCO_0006.png -0 63ms
IESCO_0002.jpg -0 88ms
IESCO_0003.png -0 78ms
IESCO_0005.png -0 67ms
KESC_0002.png -0 87ms
KESC_0003.png -0 87ms
KESC_0005.png -0 85ms
KESC_0006.png -0 86ms
LESCO_0001.png -0 75ms
LESCO_0002.png -0 116ms
LESCO_0008.png -0 97ms
```

</details>

### 🤖 Claude

All zero, which could be right for scans but is suspicious for the phone photos. Testing with a deliberately rotated real bill:

<details><summary>🔧 Bash: Check skew estimate on rotated real bills</summary>

```
{
  "command": "S=/private/tmp/claude-502/s/[number]/scratchpad; cat > $S/skew2.mts <<'EOF'\nimport { readFileSync } from \"node:fs\";\nimport sharp from \"sharp\";\nimport { estimateSkew } from \"~/code/app-challenge-01/source/lib/image\";\nfor (const f of [\"../context/train/bills/KESC_0008.png\",\"../context/train/bills/IESCO_0004.jpg\",\"../context/train/bills/LESCO_0006.png\"]) for (const d of [2, -3.5]) {\n  const img = await sharp(readFileSync(f)).rotate(d, { background: \"#fff\" }).png().toBuffer();\n  console.log(f.split(\"/\").pop(), d, await estimateSkew(img));\n}\nEOF\nnpx tsx $S/skew2.mts",
  "description": "Check skew estimate on rotated real bills"
}
```

</details>

<details><summary>Result</summary>

```
Exit code 1
node:internal/modules/package_json_reader:301
  throw new ERR_MODULE_NOT_FOUND(packageName, fileURLToPath(base), null);
        ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'sharp' imported from /private/tmp/claude-502/s/[number]/scratchpad/skew2.mts
    at Object.getPackageJSONURL (node:internal/modules/package_json_reader:301:9)
    at packageResolve (node:internal/modules/esm/resolve:764:81)
    at moduleResolve (node:internal/modules/esm/resolve:855:18)
    at defaultResolve (node:internal/modules/esm/resolve:988:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:697:20)
    at #resolveAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:714:38)
    at nextStep (node:internal/modules/customization_hooks:189:26)
    at resolveBaseSync (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:11092)
    at resolveDirectorySync (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:12398)
    at resolveTsPathsSync (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:13605) {
  code: 'ERR_MODULE_NOT_FOUND'
}

Node.js v24.15.0
```

</details>

<details><summary>🔧 Bash: Check skew estimate on rotated real bills</summary>

```
{
  "command": "S=/private/tmp/claude-502/s/[number]/scratchpad; sed -i '' 's#from \"sharp\"#from \"~/code/app-challenge-01/source/node_modules/sharp/lib/index.js\"#' $S/skew2.mts && npx tsx $S/skew2.mts",
  "description": "Check skew estimate on rotated real bills"
}
```

</details>

<details><summary>Result</summary>

```
Exit code 1
node:internal/modules/esm/resolve:271
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module '~/code/app-challenge-01/source/node_modules/sharp/lib/index.js' imported from /private/tmp/claude-502/s/[number]/scratchpad/skew2.mts
    at finalizeResolution (node:internal/modules/esm/resolve:271:11)
    at moduleResolve (node:internal/modules/esm/resolve:861:10)
    at defaultResolve (node:internal/modules/esm/resolve:988:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:697:20)
    at #resolveAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:714:38)
    at nextStep (node:internal/modules/customization_hooks:189:26)
    at resolveBaseSync (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:11092)
    at resolveDirectorySync (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:12398)
    at resolveTsPathsSync (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:13605)
    at resolve (file://~/code/app-challenge-01/source/node_modules/tsx/dist/register-nyXW-TH3.mjs:2:16832) {
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file://~/code/app-challenge-01/source/node_modules/sharp/lib/index.js'
}

Node.js v24.15.0
```

</details>

<details><summary>🔧 Bash: Check skew estimate on rotated real bills</summary>

```
{
  "command": "S=/private/tmp/claude-502/s/[number]/scratchpad; sed 's#from \"/Users.*sharp/lib/index.js\"#from \"sharp\"#' $S/skew2.mts > .cache/skew2.mts && npx tsx .cache/skew2.mts; rm .cache/skew2.mts",
  "description": "Check skew estimate on rotated real bills"
}
```

</details>

<details><summary>Result</summary>

```
KESC_0008.png 2 2
KESC_0008.png -3.5 -3.5
IESCO_0004.jpg 2 2
IESCO_0004.jpg -3.5 -3.5
LESCO_0006.png 2 2.1
LESCO_0006.png -3.5 -3.5
```

</details>

<details><summary>🔧 Bash: Read normaliser and rest of fixture</summary>

```
{
  "command": "sed -n 1,60p lib/normalise.ts && sed -n 20,60p lib/fixtures/raw-kesc-0008.ts",
  "description": "Read normaliser and rest of fixture"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Convert printed bill text to typed values (participant guide §5.2).
 * These functions only reformat: they never round, recalculate or guess.
 * Anything they can't read unambiguously becomes `null`.
 */

type Text = string | null | undefined;

const NUMBER = /^[+-]?\d+(\.\d+)?$/;

function toNumber(s: string): number | null {
  return NUMBER.test(s) ? Number(s) : null;
}

/**
 * Amounts in PKR: `Rs. 19,964` → 19964, `38209CR` → -38209, `(1,234)` → -1234.
 * A `DR` (debit) suffix is dropped.
 */
export function parseAmount(text: Text): number | null {
  if (text == null) return null;
  let s = text.trim();
  if (!s) return null;

  let negate = false;
  const suffix = /\s*(cr|dr)\.?$/i.exec(s);
  if (suffix) {
    negate = suffix[1].toLowerCase() === "cr";
    s = s.slice(0, suffix.index);
  }
  const paren = /^\((.*)\)$/.exec(s);
  if (paren) {
    negate = true;
    s = paren[1];
  }
  s = s.replace(/^(rs\.?|pkr)\s*/i, "").replace(/[,\s]/g, "");

  const n = toNumber(s);
  if (n == null) return null;
  return negate ? -Math.abs(n) : n;
}

/** Plain numbers such as readings, units and load: `8,970` → 8970, `3 KW` → 3. */
export function parseNumber(text: Text): number | null {
  if (text == null) return null;
  const s = text
    .trim()
    .replace(/\s*(kwh|kw|units?)\.?$/i, "")
    .replace(/[,\s]/g, "");
  return s ? toNumber(s) : null;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

/** "Sep", "SEPT", "September" → 9; anything else → null. */
function monthFromName(word: string): number | null {
  const w = word.toLowerCase();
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
    { label: "MUCT (KMC)", type: "municipal_tax", amoun
… [1881 more characters truncated]
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/reconcile.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/reconcile.test.ts",
  "content": "import { describe, expect, it, vi } from \"vitest\";\nimport { normaliseExtraction } from \"./bill\";\nimport type { Extraction } from \"./extract\";\nimport { rawKesc0008 } from \"./fixtures/raw-kesc-0008\";\nimport { projectLevel1 } from \"./level1\";\nimport { reconcile, type Rereader } from \"./reconcile\";\nimport { Level1, type RawExtraction } from \"./schema\";\n\nconst meta: Extraction[\"meta\"] = {\n  model: \"m\",\n  prompt: \"extract\",\n  promptVersion: \"1\",\n  detail: \"high\",\n  reasoningEffort: null,\n  ms: 1,\n  usage: null,\n  image: { width: 1, height: 1 },\n};\n\nfunction read(edit: (r: RawExtraction) => void = () => {}): Extraction {\n  const raw = structuredClone(rawKesc0008);\n  edit(raw);\n  const bill = normaliseExtraction(raw);\n  return { raw, bill, level1: projectLevel1(bill), meta };\n}\n\nconst noReread: Rereader = vi.fn(async () => {\n  throw new Error(\"re-read should not be called\");\n});\nconst rereadWith = (answers: Record<string, unknown>): Rereader => vi.fn(async () => answers);\nconst outcome = (v: Awaited<ReturnType<typeof reconcile>>, field: string) => v.fields.find((f) => f.field === field)!;\n\ndescribe(\"reconcile\", () => {\n  it(\"identical reads: every field agreed with high confidence, no re-read\", async () => {\n    const v = await reconcile(read(), read(), noReread);\n    expect(v.level1).toEqual(read().level1);\n    expect(v.fields.every((f) => f.resolution === \"agreed\" && f.confidence === \"high\")).toBe(true);\n    expect(v.disputed).toEqual([]);\n    expect(noReread).not.toHaveBeenCalled();\n  });\n\n  it(\"prefers the read whose charge lines add up to the total\", async () => {\n    const second = read((r) => (r.charges[1].amount = \"1,045.00\"));\n    const v = await reconcile(read(), second, noReread);\n    expect(v.level1.charges).toEqual(read().level1.charges);\n    expect(outcome(v, \"charges\")).toMatchObject({ resolution: \"check\", confidence: \"high\" });\n  });\n\n  it(\"takes the second read when only its current bill passes the checks, and patches the bill\", async () => {\n    const first = read((r) => (r.current_bill = \"3,480.24\"));\n    const v = await reconcile(first, read(), noReread);\n    expect(v.level1.current_bill).toBe(3430.24);\n    expect(v.bill.current_bill).toBe(3430.24);\n    expect(outcome(v, \"current_bill\")).toMatchObject({ first: 3480.24, second: 3430.24, resolution: \"check\" });\n    expect(v.checks.final.every((c) => c.status !== \"fail\")).toBe(true);\n  });\n\n  it(\"re-reads a field no check covers and accepts an answer matching one read\", async () => {\n    const reread = rereadWith({ tariff: \"A1-R\" });\n    const v = await reconcile(read(), read((r) => (r.tariff = \"A1-B\")), reread);\n    expect(reread).toHaveBeenCalledWith([{ field: \"tariff\", candidates: [\"A1-R\", \"A1-B\"] }]);\n    expect(v.level1.tariff).toBe(\"A1-R\");\n    expect(outcome(v, \"tariff\")).toMatchObject({ resolution: \"reread\", confidence: \"medium\", reread: \"A1-R\" });\n  });\n\n  it(\"returns null when the re-read matches neither read\", async () => {\n    const v = await reconcile(read(), read((r) => (r.tariff = \"A1-B\")), rereadWith({ tariff: \"A2-R\" }));\n    expect(v.level1.tariff).toBeNull();\n    expect(outcome(v, \"tariff\")).toMatchObject({ resolution: \"null\", confidence: \"low\" });\n  });\n\n  it(\"returns null when the re-read is unavailable\", async () => {\n    const failing: Rereader = async () => {\n      throw new Error(\"timeout\");\n    };\n    const v = await reconcile(read(), read((r) => (r.sanctioned_load_kw = \"5\")), failing);\n    expect(v.level1.sanctioned_load_kw).toBeNull();\n    expect(outcome(v, \"sanctioned_load_kw\").note).toMatch(/timeout/);\n  });\n\n  it(\"a null in one read and a value in the other is a dispute; the re-read decides\", async () => {\n    const v = await reconcile(read((r) => (r.arrears = null)), read(), r
… [2394 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/reconcile.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/reconcile.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/reconcile.ts",
  "content": "/**\n * Reconcile two reads of the same bill (record 004, steps 3–5).\n *\n * Field by field over the Level 1 object:\n *   agreed            → keep (confidence drops to medium if a check involving it fails)\n *   disputed, then in order:\n *     1. the value that passes the arithmetic checks the other fails  → \"check\"\n *     2. a targeted re-read that matches one of the two values        → \"reread\"\n *     3. otherwise `null`                                             → \"null\"\n *        (lists can't be null: the first read is kept, low confidence → \"kept_first\")\n *\n * Pure apart from the injected re-reader, so it is unit-tested without the API.\n */\nimport { factsFrom, runChecks, type CheckFacts, type CheckResult, type Level1Field } from \"./checks\";\nimport { compareValue } from \"./eval\";\nimport type { Extraction } from \"./extract\";\nimport { LEVEL1_KEYS, Level1, type Bill } from \"./schema\";\n\nexport type Resolution = \"agreed\" | \"check\" | \"reread\" | \"null\" | \"kept_first\";\nexport type Confidence = \"high\" | \"medium\" | \"low\";\n\nexport interface FieldOutcome {\n  field: Level1Field;\n  first: unknown;\n  second: unknown;\n  final: unknown;\n  resolution: Resolution;\n  confidence: Confidence;\n  /** The re-read's (normalised) answer, when one was made. */\n  reread?: unknown;\n  note?: string;\n}\n\nexport interface RereadRequest {\n  field: Level1Field;\n  candidates: [unknown, unknown];\n}\n\n/**\n * Returns a normalised Level 1 value per requested field: `null` means the model\n * found it not printed or unreadable; a missing key means no answer.\n */\nexport type Rereader = (requests: RereadRequest[]) => Promise<Partial<Record<Level1Field, unknown>>>;\n\nexport interface OtherDisagreement {\n  field: string;\n  first: unknown;\n  second: unknown;\n}\n\nexport interface Reconciled {\n  level1: Level1;\n  /** The first read's full bill with resolved Level 1 values applied (for Level 2 and the UI). */\n  bill: Bill;\n  fields: FieldOutcome[];\n  disputed: Level1Field[];\n  checks: { first: CheckResult[]; second: CheckResult[]; final: CheckResult[] };\n  /** Differences outside Level 1 (history, FPA, net metering), logged but not changed. */\n  otherDisagreements: OtherDisagreement[];\n}\n\nconst LIST_FIELDS = new Set<Level1Field>([\"charges\", \"taxes\"]);\n\nfunction checksFor(facts: CheckFacts, field: Level1Field) {\n  const rs = runChecks(facts).filter((r) => r.fields.includes(field));\n  return {\n    pass: rs.filter((r) => r.status === \"pass\").length,\n    fail: rs.filter((r) => r.status === \"fail\").length,\n  };\n}\n\n/** 0 or 1 if exactly one candidate passes its checks and the other fails one; otherwise null. */\nfunction decideByChecks(base: CheckFacts, field: Level1Field, candidates: [unknown, unknown]): 0 | 1 | null {\n  const [a, b] = candidates.map((c) => checksFor({ ...base, [field]: c } as CheckFacts, field));\n  const clean = (x: typeof a) => x.fail === 0 && x.pass > 0;\n  if (clean(a) && b.fail > 0) return 0;\n  if (clean(b) && a.fail > 0) return 1;\n  return null;\n}\n\nfunction otherDisagreements(a: Bill, b: Bill): OtherDisagreement[] {\n  const out: OtherDisagreement[] = [];\n  const add = (field: string, x: unknown, y: unknown) => {\n    if ((x ?? null) !== (y ?? null)) out.push({ field, first: x ?? null, second: y ?? null });\n  };\n  add(\"net_metered\", a.net_metered, b.net_metered);\n  add(\"fpa.amount\", a.fpa.amount, b.fpa.amount);\n  add(\"fpa.month\", a.fpa.month, b.fpa.month);\n  const months = [...new Set([...a.history, ...b.history].map((h) => h.month).filter(Boolean))].sort() as string[];\n  for (const m of months) {\n    const x = a.history.find((h) => h.month === m);\n    const y = b.history.find((h) => h.month === m);\n    for (const col of [\"units\", \"billed_amount\", \"payment\"] as const) add(`history.${m}.${col}`, x?.[col], y?.[col]);\n  }\n  return out;\n}\n\n/
… [4109 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Run reconcile tests</summary>

```
{
  "command": "npx vitest run lib/reconcile.test.ts 2>&1 | tail -40",
  "description": "Run reconcile tests"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/reconcile.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
RUN  v5.1.2 ~/code/app-challenge-01/source

 ❯ lib/reconcile.test.ts (12 tests | 1 failed) 22ms
   ❯ reconcile (12)
     × always returns a valid Level 1 object 4ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  lib/reconcile.test.ts > reconcile > always returns a valid Level 1 object
AssertionError: expected [ 'bill_month', 'tariff', 'taxes' ] to deeply equal [ 'bill_month', 'taxes', 'tariff' ]

- Expected
+ Received

  [
    "bill_month",
-   "taxes",
    "tariff",
+   "taxes",
  ]

 ❯ lib/reconcile.test.ts:130:31
    128|     const v = await reconcile(read(), second, rereadWith({}));
    129|     expect(() => Level1.parse(v.level1)).not.toThrow();
    130|     expect(v.disputed.sort()).toEqual(["bill_month", "taxes", "tariff"…
       |                               ^
    131|   });
    132| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 11 passed (12)
   Start at  14:14:58
   Duration  199ms (import 49%, transform 29%, tests 20%, worker 2%)
```

</details>

### 🤖 Claude

Test typo (sort order). Fixing the expectation:

<details><summary>🔧 Bash: Fix expectation and run all tests</summary>

```
{
  "command": "sed -i '' 's/\\[\"bill_month\", \"taxes\", \"tariff\"\\]/[\"bill_month\", \"tariff\", \"taxes\"]/' lib/reconcile.test.ts && npx vitest run 2>&1 | tail -5",
  "description": "Fix expectation and run all tests"
}
```

</details>

<details><summary>Result</summary>

```
Test Files  11 passed (11)
      Tests  178 passed (178)
   Start at  14:15:01
   Duration  2.50s (tests 68%, import 24%, transform 7%, worker 1%)
[This command modified 1 file you've previously read: lib/reconcile.test.ts. Call Read before editing.]
```

</details>

### 🤖 Claude

178 tests pass. Now the live pieces: the targeted re-read prompt and call, and the `verifyBill` orchestrator.

<details><summary>🔧 Bash: Export lineItems helper; read prompts README</summary>

```
{
  "command": "sed -i '' 's/^function lineItems</export function lineItems</' lib/bill.ts && grep -n \"lineItems\" lib/bill.ts && cat prompts/README.md",
  "description": "Export lineItems helper; read prompts README"
}
```

</details>

<details><summary>Result</summary>

```
16:export function lineItems<T extends { label: string; amount: string | null; type: string }>(items: T[]) {
81:    charges: lineItems(raw.charges),
83:    taxes: lineItems(raw.taxes),
# Prompts

Versioned prompt files sent to the models (part of the submission trajectory). Never inline prompts in code.
Each file starts with `<!-- version: N -->`. Bump the version when the prompt changes; the version is saved with every extraction and eval result.

- `extract.md`: first read of a bill → strict structured output (`RawExtraction` in `lib/schema.ts`). Layout rules follow records 005 and 008.
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/prompts/reread.md</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/prompts/reread.md",
  "content": "<!-- version: 1 -->\nTwo independent reads of the same Pakistani electricity bill disagree on a few fields. You are the tie-breaker: look again at the bill and report what is **printed** for each field you are asked about.\n\nYou get the whole bill, then enlarged overlapping crops of it (top-left, top-right, bottom-left, bottom-right) so small print is easier to read. Use the crops to read digits, decimals and signs exactly.\n\n# Rules\n\n1. **Copy, don't compute.** Copy the value character for character as printed: keep commas, decimals, `Rs.`, minus signs and `CR` suffixes. Never add, subtract, round or correct.\n2. **The two reads are hints, not answers.** They tell you which value to look at. Don't pick one because it is listed: read the bill. If what is printed differs from both, report what is printed.\n3. **`null` when uncertain.** If the value is not printed, blank, covered by a grey or black box, cut off, or you can't read every digit with certainty, answer `null`. A wrong value costs more than `null`.\n4. **Printed text only.** Ignore handwriting, pen marks and stamps.\n5. **No personal identifiers** (names, addresses, account, reference, consumer or meter numbers) in any answer.\n6. Answer every field you are asked about, once, using the field name given.\n\n# Answer format\n\n- Single values: put the printed text in `printed` and set `items` to `null`.\n- `charges` / `taxes`: list every printed line of that section in `items` (label, type, amount as printed), in printed order, and set `printed` to `null`. Use the same types and section rules as the extraction rules below.\n- `payable_after_due_date`: the **highest** amount payable after the due date that is printed.\n- `previous_reading` / `current_reading`: the single printed meter reading; `null` if the bill prints several register rows or a meter change.\n- In `where`, say briefly where on the bill you read it (section and label), without copying any identifiers.\n\nThe extraction rules the reads followed are below, for reference on layouts and field meanings.\n"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/reread.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/reread.ts",
  "content": "/**\n * Targeted re-read of disputed fields (record 004, step 4.2).\n *\n * The bills carry no coordinates, so instead of cropping one field the model gets\n * the enhanced page plus enlarged overlapping quadrant crops, and a narrow question\n * per disputed field. Answers come back as printed text and are normalised here\n * exactly like a first read.\n */\nimport { z } from \"zod\";\nimport { lineItems } from \"./bill\";\nimport type { Level1Field } from \"./checks\";\nimport { getModel } from \"./config\";\nimport { prepareImage, zoomTiles } from \"./image\";\nimport { parseAmount, parseDate, parseMonth, parseNumber } from \"./normalise\";\nimport { callStructuredWithUsage } from \"./openai\";\nimport { loadPrompt } from \"./prompts\";\nimport type { Rereader, RereadRequest } from \"./reconcile\";\nimport { CHARGE_TYPES, LEVEL1_KEYS, PROVIDERS, TAX_TYPES } from \"./schema\";\n\nexport const RereadAnswer = z.object({\n  answers: z.array(\n    z.object({\n      field: z.enum(LEVEL1_KEYS as [Level1Field, ...Level1Field[]]),\n      printed: z.string().nullable(),\n      items: z\n        .array(z.object({ label: z.string(), type: z.string(), amount: z.string().nullable() }))\n        .nullable(),\n      where: z.string(),\n    }),\n  ),\n});\nexport type RereadAnswer = z.infer<typeof RereadAnswer>;\n\ntype Answer = RereadAnswer[\"answers\"][number];\n\n/** Printed text → the normalised Level 1 value for that field. */\nexport function normaliseAnswer(a: Answer): unknown {\n  const p = a.printed;\n  switch (a.field) {\n    case \"provider\": {\n      const v = p?.trim().toUpperCase().replace(/^KESC$/, \"KE\");\n      return PROVIDERS.includes(v as never) ? v : null;\n    }\n    case \"tariff\":\n      return p?.trim() || null;\n    case \"bill_month\":\n      return parseMonth(p);\n    case \"reading_date\":\n    case \"issue_date\":\n    case \"due_date\":\n      return parseDate(p);\n    case \"sanctioned_load_kw\":\n    case \"previous_reading\":\n    case \"current_reading\":\n    case \"units_consumed\":\n      return parseNumber(p);\n    case \"charges\":\n    case \"taxes\": {\n      const allowed: readonly string[] = a.field === \"charges\" ? CHARGE_TYPES : TAX_TYPES;\n      const fallback = a.field === \"charges\" ? \"other\" : \"other_tax\";\n      const items = (a.items ?? []).map((i) => ({ ...i, type: allowed.includes(i.type) ? i.type : fallback }));\n      return lineItems(items).map(({ type, amount }) => ({ type, amount }));\n    }\n    default:\n      return parseAmount(p);\n  }\n}\n\nconst show = (v: unknown) => (v === null ? \"null (not printed / unreadable)\" : JSON.stringify(v));\n\nexport function rereadQuestion(requests: RereadRequest[]): string {\n  const lines = requests.map(\n    ({ field, candidates: [a, b] }) => `- \\`${field}\\`: read 1 = ${show(a)}; read 2 = ${show(b)}`,\n  );\n  return [\n    \"The two reads disagree on these fields (values shown after normalisation: numbers without commas, credits negative, dates as YYYY-MM-DD):\",\n    ...lines,\n    \"\",\n    \"Report what is printed for each field.\",\n  ].join(\"\\n\");\n}\n\nexport interface RereadOptions {\n  model?: string;\n}\n\n/** A `Rereader` bound to one (enhanced) bill image. */\nexport function makeRereader(image: Buffer, opts: RereadOptions = {}): Rereader & { lastMeta?: unknown } {\n  const fn = async (requests: RereadRequest[]) => {\n    const model = opts.model ?? getModel(\"extract\");\n    const prompt = loadPrompt(\"reread\");\n    const extractRules = loadPrompt(\"extract\");\n    const [page, tiles] = await Promise.all([prepareImage(image), zoomTiles(image)]);\n    const tileImages = await Promise.all(tiles.map((t) => prepareImage(t.buffer)));\n\n    const started = Date.now();\n    const { output, usage } = await callStructuredWithUsage({\n      model,\n      schema: RereadAnswer,\n      schemaName: \"bill_reread\",\n      instructions: `${prompt.
… [1181 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/prompts/reread.md (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/reread.ts (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Refactoring the re-reader's call log so it's typed properly, then adding the orchestrator:

<details><summary>🔧 Bash: Refactor rereader call log</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/reread.ts'\ns=open(p).read()\ns=s.replace('''export interface RereadOptions {\n  model?: string;\n}\n\n/** A `Rereader` bound to one (enhanced) bill image. */\nexport function makeRereader(image: Buffer, opts: RereadOptions = {}): Rereader & { lastMeta?: unknown } {\n  const fn = async (requests: RereadRequest[]) => {''','''export interface RereadOptions {\n  model?: string;\n}\n\nexport interface RereadCall {\n  model: string;\n  promptVersion: string;\n  ms: number;\n  usage: { input_tokens: number; output_tokens: number } | null;\n  fields: Level1Field[];\n  answers: RereadAnswer[\"answers\"];\n}\n\n/** A `Rereader` bound to one (enhanced) bill image. Each call is appended to `log`. */\nexport function makeRereader(image: Buffer, opts: RereadOptions = {}, log: RereadCall[] = []): Rereader {\n  return async (requests: RereadRequest[]) => {''')\ns=s.replace('''    fn.lastMeta = { model, promptVersion: prompt.version, ms: Date.now() - started, usage, answers: output.answers };''','''    log.push({\n      model,\n      promptVersion: prompt.version,\n      ms: Date.now() - started,\n      usage,\n      fields: requests.map((r) => r.field),\n      answers: output.answers,\n    });''')\ns=s.replace('''    return result;\n  };\n  return fn as Rereader & { lastMeta?: unknown };\n}''','''    return result;\n  };\n}''')\nopen(p,'w').write(s)\nEOF",
  "description": "Refactor rereader call log"
}
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/verify.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/verify.ts",
  "content": "/**\n * Verified extraction (record 004): first read and second read in parallel,\n * then reconciliation with checks and targeted re-reads.\n *\n *   original image ──► first read (EXTRACT_MODEL)            ─┐\n *   enhanced image ──► second read (VERIFY_MODEL)            ─┼─► reconcile ─► Level 1 + Bill + log\n *   enhanced image + zoomed crops ──► re-read (on dispute)   ─┘\n *\n * If one read fails, the other is used unverified (all fields medium confidence)\n * rather than failing the bill.\n */\nimport { runChecks, factsFrom } from \"./checks\";\nimport { getModel } from \"./config\";\nimport { extractBill, type Extraction, type ExtractOptions } from \"./extract\";\nimport { enhanceImage } from \"./image\";\nimport { reconcile, type Reconciled } from \"./reconcile\";\nimport { makeRereader, type RereadCall } from \"./reread\";\nimport { LEVEL1_KEYS, type Bill, type Level1, type Provider } from \"./schema\";\n\nexport interface VerifyOptions {\n  providerHint?: Provider | null;\n  extractModel?: string;\n  verifyModel?: string;\n  rereadModel?: string;\n  detail?: ExtractOptions[\"detail\"];\n  reasoningEffort?: ExtractOptions[\"reasoningEffort\"];\n  /** Called as soon as the first read is ready (the web app shows it before verification finishes). */\n  onFirstRead?: (first: Extraction) => void;\n}\n\nexport interface VerifiedExtraction {\n  level1: Level1;\n  bill: Bill;\n  first: Extraction;\n  second: Extraction | null;\n  reconciliation: Omit<Reconciled, \"level1\" | \"bill\">;\n  rereads: RereadCall[];\n  meta: { verified: boolean; deskewDegrees: number; ms: number; error?: string };\n}\n\nconst message = (err: unknown) => (err instanceof Error ? err.message : String(err));\n\n/** Reconciliation result when only one read is available. */\nfunction unverified(ex: Extraction, note: string): Omit<Reconciled, \"level1\" | \"bill\"> {\n  const checks = runChecks(factsFrom(ex.bill, ex.level1));\n  const failing = new Set(checks.filter((c) => c.status === \"fail\").flatMap((c) => c.fields));\n  return {\n    fields: LEVEL1_KEYS.map((field) => ({\n      field,\n      first: ex.level1[field],\n      second: null,\n      final: ex.level1[field],\n      resolution: \"agreed\",\n      confidence: failing.has(field) ? \"low\" : \"medium\",\n      note,\n    })),\n    disputed: [],\n    checks: { first: checks, second: [], final: checks },\n    otherDisagreements: [],\n  };\n}\n\nexport async function verifyBill(image: Buffer, opts: VerifyOptions = {}): Promise<VerifiedExtraction> {\n  const started = Date.now();\n  const common = { providerHint: opts.providerHint, detail: opts.detail, reasoningEffort: opts.reasoningEffort };\n\n  const firstP = extractBill(image, { ...common, model: opts.extractModel ?? getModel(\"extract\") }).then((ex) => {\n    opts.onFirstRead?.(ex);\n    return ex;\n  });\n  const enhanced = await enhanceImage(image);\n  const secondP = extractBill(enhanced.buffer, { ...common, model: opts.verifyModel ?? getModel(\"verify\") });\n  const [r1, r2] = await Promise.allSettled([firstP, secondP]);\n\n  const meta = (verified: boolean, error?: string) => ({\n    verified,\n    deskewDegrees: enhanced.deskewDegrees,\n    ms: Date.now() - started,\n    ...(error ? { error } : {}),\n  });\n\n  if (r1.status === \"rejected\" && r2.status === \"rejected\") throw r1.reason;\n  if (r1.status === \"rejected\" || r2.status === \"rejected\") {\n    const ok = (r1.status === \"fulfilled\" ? r1.value : (r2 as PromiseFulfilledResult<Extraction>).value);\n    const failed = r1.status === \"rejected\" ? `first read failed: ${message(r1.reason)}` : `second read failed: ${message((r2 as PromiseRejectedResult).reason)}`;\n    return { level1: ok.level1, bill: ok.bill, first: ok, second: null, reconciliation: unverified(ok, failed), rereads: [], meta: meta(false, failed) };\n  }\n\n  const rereads: RereadCall[] = [];\n  const rereader = makeRereader(enhan
… [258 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
(Bash completed with no output)
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/verify.ts (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

Diagnostics are from before the refactor; running the real typecheck plus a test for the re-read normaliser:

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/reread.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/reread.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { normaliseAnswer, rereadQuestion } from \"./reread\";\n\nconst a = (field: string, printed: string | null, items: { label: string; type: string; amount: string | null }[] | null = null) =>\n  normaliseAnswer({ field: field as never, printed, items, where: \"x\" });\n\ndescribe(\"normaliseAnswer\", () => {\n  it(\"normalises each field like a first read\", () => {\n    expect(a(\"current_bill\", \"Rs. 3,430.24\")).toBe(3430.24);\n    expect(a(\"arrears\", \"38209CR\")).toBe(-38209);\n    expect(a(\"units_consumed\", \"151\")).toBe(151);\n    expect(a(\"bill_month\", \"Apr-26\")).toBe(\"2026-04\");\n    expect(a(\"due_date\", \"21st Apr 2026\")).toBe(\"2026-04-21\");\n    expect(a(\"tariff\", \" A1-R \")).toBe(\"A1-R\");\n    expect(a(\"provider\", \"KESC\")).toBe(\"KE\");\n    expect(a(\"provider\", \"WAPDA\")).toBeNull();\n    expect(a(\"payable_after_due_date\", null)).toBeNull();\n  });\n\n  it(\"normalises line items: drops 0 lines, makes subsidies negative, maps unknown types\", () => {\n    expect(\n      a(\"charges\", null, [\n        { label: \"Total Electricity Charges\", type: \"energy\", amount: \"6,102\" },\n        { label: \"Subsidies\", type: \"subsidy\", amount: \"3,332\" },\n        { label: \"Meter Rent\", type: \"rent\", amount: \"25\" },\n        { label: \"Zero\", type: \"fixed\", amount: \"0\" },\n      ]),\n    ).toEqual([\n      { type: \"energy\", amount: 6102 },\n      { type: \"subsidy\", amount: -3332 },\n      { type: \"other\", amount: 25 },\n    ]);\n    expect(a(\"taxes\", null, [{ label: \"PTV\", type: \"tv_fee\", amount: \"35\" }])).toEqual([{ type: \"other_tax\", amount: 35 }]);\n    expect(a(\"taxes\", null, null)).toEqual([]);\n  });\n});\n\ndescribe(\"rereadQuestion\", () => {\n  it(\"lists each disputed field with both reads\", () => {\n    const q = rereadQuestion([\n      { field: \"tariff\", candidates: [\"A1-R\", \"A1-B\"] },\n      { field: \"arrears\", candidates: [null, -0.53] },\n    ]);\n    expect(q).toContain('- `tariff`: read 1 = \"A1-R\"; read 2 = \"A1-B\"');\n    expect(q).toContain(\"- `arrears`: read 1 = null (not printed / unreadable); read 2 = -0.53\");\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Bash: Run tests, typecheck and lint</summary>

```
{
  "command": "npx vitest run 2>&1 | tail -6 && npm run typecheck 2>&1 | tail -20 && npm run lint 2>&1 | tail -20",
  "description": "Run tests, typecheck and lint"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/reread.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
Test Files  12 passed (12)
      Tests  181 passed (181)
   Start at  14:16:02
   Duration  1.33s (tests 45%, import 42%, transform 12%, worker 1%)


> utility-bill-decoder@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully

> utility-bill-decoder@0.1.0 lint
> eslint
```

</details>

<details><summary>🔧 Bash: Add --verify and --degrade to eval script</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/eval.ts'\ns=open(p).read()\ns=s.replace(''' *   npm run eval -- --rescore .cache/eval/<run>    # re-score saved extractions, no API calls\n''',''' *   npm run eval -- --rescore .cache/eval/<run>    # re-score saved extractions, no API calls\n *   npm run eval -- --verify                       # full pipeline (record 004): first read, second read, reconcile\n *   npm run eval -- --verify --degrade             # same on degraded copies (blurred, low-res, tilted photos)\n''')\ns=s.replace('''import { actualExtra, pct, scoreBill, summarise, type BillScore, type Golden } from \"../lib/eval\";''','''import { actualExtra, pct, scoreBill, summarise, type BillScore, type Golden } from \"../lib/eval\";\nimport { verifyBill, type VerifiedExtraction } from \"../lib/verify\";\nimport sharp from \"sharp\";''')\ns=s.replace('''    rescore: { type: \"string\" },\n  },''','''    rescore: { type: \"string\" },\n    verify: { type: \"boolean\", default: false },\n    degrade: { type: \"boolean\", default: false },\n  },''')\ns=s.replace('''async function main() {''','''/**\n * A deterministic \"bad phone photo\": 45% resolution, slight blur, 1.5° tilt, heavy JPEG.\n * Stresses the reads so the effect of verification is measurable on bills that a\n * single read already gets right at full quality.\n */\nasync function degrade(img: Buffer): Promise<Buffer> {\n  const meta = await sharp(img).metadata();\n  return sharp(img)\n    .rotate()\n    .flatten({ background: \"#ffffff\" })\n    .resize(Math.round(meta.width! * 0.45))\n    .blur(0.8)\n    .rotate(1.5, { background: \"#ffffff\" })\n    .jpeg({ quality: 35 })\n    .toBuffer();\n}\n\ntype Result = { score: BillScore; firstScore?: BillScore; meta: Extraction[\"meta\"]; verified?: VerifiedExtraction };\n\nasync function main() {''')\ns=s.replace('''    [new Date().toISOString().slice(0, 16).replace(/[:T]/g, \"-\"), model, detail, effort, args.label]''','''    [new Date().toISOString().slice(0, 16).replace(/[:T]/g, \"-\"), model, detail, effort, args.verify && \"verify\", args.degrade && \"degraded\", args.label]''')\ns=s.replace('''  const results = await pool(goldens, Number(args.concurrency), async (g) => {\n    const cached = path.join(cacheDir, `${g.bill_id}.json`);\n    let ex: Extraction;\n    if (args.rescore) {\n      ex = JSON.parse(readFileSync(cached, \"utf8\"));\n    } else {\n      try {\n        ex = await extractBill(readFileSync(path.join(REPO_ROOT, g.image)), {\n          model,\n          detail,\n          reasoningEffort: effort,\n          providerHint: providerFromFileName(g.image),\n        });\n      } catch (err) {\n        console.log(`  ${g.bill_id}: ERROR ${err instanceof Error ? err.message : err}`);\n        return null;\n      }\n      writeFileSync(cached, JSON.stringify(ex, null, 2));\n    }\n    const score = scoreBill(g, ex.level1, actualExtra(ex.bill));\n    console.log(`  ${g.bill_id.padEnd(30)} ${score.correct}/${score.total}  ${(ex.meta.ms / 1000).toFixed(0)}s`);\n    return { score, meta: ex.meta };\n  });\n\n  const ok = results.filter((r): r is { score: BillScore; meta: Extraction[\"meta\"] } => r != null);''','''  const results = await pool(goldens, Number(args.concurrency), async (g): Promise<Result | null> => {\n    const cached = path.join(cacheDir, `${g.bill_id}.json`);\n    let saved: Extraction | VerifiedExtraction;\n    if (args.rescore) {\n      saved = JSON.parse(readFileSync(cached, \"utf8\"));\n    } else {\n      try {\n        let image = readFileSync(path.join(REPO_ROOT, g.image));\n        if (args.degrade) image = await degrade(image);\n        const opts = { detail, reasoningEffort: effort, providerHint: providerFromFileName(g.image) };\n        saved = args.verify\n          ? await verifyBill(image, { ...opts, extractModel: model })\n          : await extractBill(image, { ...opts, model });\n      } catch (err) {\n        console.log(`  ${g.bill_id}: ERROR ${err instanceof Error ? err.messa
… [4755 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
Generating route types...
✓ Types generated successfully
scripts/eval.ts(112,27): error TS2322: Type 'Buffer<ArrayBufferLike>' is not assignable to type 'NonSharedBuffer'.
  Type 'ArrayBufferLike' is not assignable to type 'ArrayBuffer'.
    Type 'SharedArrayBuffer' is missing the following properties from type 'ArrayBuffer': resizable, resize, detached, transfer, transferToFixedLength

> utility-bill-decoder@0.1.0 lint
> eslint
```

</details>

<details><summary>🔧 Bash: Fix types and run verified eval on golden bills</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/eval.ts'\ns=open(p).read()\ns=s.replace(\"let image = readFileSync(\",\"let image: Buffer = readFileSync(\")\ns=s.replace('''function r1(expected: unknown, actual: unknown) {\n  return compareValue(expected, actual);\n}\n\n''','')\ns=s.replace(\"scored ? r1(\",\"scored ? compareValue(\")\nopen(p,'w').write(s)\nEOF\nnpm run typecheck 2>&1 | tail -3; npm run lint 2>&1 | tail -3; npm run eval -- --verify --concurrency 4 2>&1 | tail -40",
  "description": "Fix types and run verified eval on golden bills",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
Generating route types...
✓ Types generated successfully
> utility-bill-decoder@0.1.0 lint
> eslint


> utility-bill-decoder@0.1.0 eval
> tsx scripts/eval.ts --verify --concurrency 4

Run 2026-12-05-09-16_gpt-6.2-sol_high_verify: 8 bills

  KESC_0008                      first 39/39 → verified 39/39  20s
  IESCO_0004                     first 53/56 → verified 53/56  20s
  KESC_0004                      first 39/39 → verified 39/39  22s
  LESCO_0005                     first 53/53 → verified 53/53  24s
  LESCO_0006                     first 56/56 → verified 56/56  15s
  LESCO_netmeter_sample_2024-07  first 10/10 → verified 10/10  19s
  LESCO_netmeter_sample_2026-07  first 50/50 → verified 50/50  17s
  IESCO_netmeter_sample_2025-05  first 19/19 → verified 19/19  25s

Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 319/322 (99.1%)
Failed calls: 0

Verification: Level 1 first read 100.0% (128/128) → verified 100.0% (128/128)
  Resolutions: {"agreed":144}; re-read calls 0; other disagreements logged 8

By field (below 100%):
  history.billed_amount        52/53
  history.payment              52/53
  history.units                72/73

Mismatches:
  IESCO_0004 history.2026-02.units: expected 116 got 118
  IESCO_0004 history.2026-06.payment: expected 3600 got 3660
  IESCO_0004 history.2026-07.billed_amount: expected 566 got null

Saved evals/results/2026-12-05-09-16_gpt-6.2-sol_high_verify.json (tokens in 49541, out 11697; avg 19.7s/bill)
```

</details>

<details><summary>🔧 Bash: Compare history disagreements with golden values</summary>

```
{
  "command": "D=.cache/eval/2026-12-05-09-16_gpt-6.2-sol_high_verify; for f in $D/*.json; do node -e '\nconst v=JSON.parse(require(\"fs\").readFileSync(process.argv[1]));const id=process.argv[1].split(\"/\").pop().replace(\".json\",\"\");\nconst fs=require(\"fs\");let g=null;for(const d of [\"evals/golden\",\"../context/research/golden\"]){try{g=JSON.parse(fs.readFileSync(d+\"/\"+id+\".json\"))}catch{}}\nfor(const o of v.reconciliation.otherDisagreements){const m=/history\\.(\\d{4}-\\d{2})\\.(\\w+)/.exec(o.field);let exp=\"?\";if(m&&g?.extra?.history){const h=g.extra.history.find(h=>h.month===m[1]);if(h&&h[m[2]]!==undefined)exp=h[m[2]]}console.log(id,o.field,\"first\",o.first,\"second\",o.second,\"golden\",exp)}' $f; done",
  "description": "Compare history disagreements with golden values"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0004 fpa.month first 2026-07 second null golden ?
IESCO_0004 history.2026-02.units first 118 second 116 golden 116
IESCO_0004 history.2026-06.payment first 3660 second 3600 golden 3600
IESCO_0004 history.2026-07.billed_amount first null second 566 golden 566
IESCO_netmeter_sample_2025-05 history.2024-06.units first 777 second 727 golden ?
IESCO_netmeter_sample_2025-05 history.2024-12.units first 54 second 64 golden ?
IESCO_netmeter_sample_2025-05 history.2025-01.units first 57 second 67 golden ?
LESCO_0005 history.2025-07.units first -781 second 781 golden ?
```

</details>

<details><summary>🔧 Read: ~/code/app-challenge-01/source/lib/reconcile.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/reconcile.test.ts",
  "offset": 108,
  "limit": 25
}
```

</details>

<details><summary>Result</summary>

```
108	
109	  it("logs differences outside Level 1 (history, FPA) without changing them", async () => {
110	    const second = read((r) => {
111	      r.history[0].units = "114";
112	      r.fpa.month = "Mar-26";
113	    });
114	    const v = await reconcile(read(), second, noReread);
115	    expect(v.otherDisagreements).toEqual([
116	      { field: "fpa.month", first: "2026-02", second: "2026-03" },
117	      { field: "history.2025-04.units", first: 141, second: 114 },
118	    ]);
119	    expect(v.bill.history[0].units).toBe(141);
120	  });
121	
122	  it("always returns a valid Level 1 object", async () => {
123	    const second = read((r) => {
124	      r.tariff = "X";
125	      r.bill_month = "May-26";
126	      r.taxes[0].amount = "92.41";
127	    });
128	    const v = await reconcile(read(), second, rereadWith({}));
129	    expect(() => Level1.parse(v.level1)).not.toThrow();
130	    expect(v.disputed.sort()).toEqual(["bill_month", "tariff", "taxes"]);
131	  });
132	});
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/lib/reconcile.test.ts</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/lib/reconcile.test.ts",
  "old_string": "  it(\"logs differences outside Level 1 (history, FPA) without changing them\", async () => {\n    const second = read((r) => {\n      r.history[0].units = \"114\";\n      r.fpa.month = \"Mar-26\";\n    });\n    const v = await reconcile(read(), second, noReread);\n    expect(v.otherDisagreements).toEqual([\n      { field: \"fpa.month\", first: \"2026-02\", second: \"2026-03\" },\n      { field: \"history.2025-04.units\", first: 141, second: 114 },\n    ]);\n    expect(v.bill.history[0].units).toBe(141);\n  });",
  "new_string": "  it(\"re-reads disputed values outside Level 1 (history, FPA) in the same call\", async () => {\n    const second = read((r) => {\n      r.history[0].units = \"114\";\n      r.history[1].units = \"183\";\n      r.fpa.month = \"Mar-26\";\n      r.tariff = \"A1-B\";\n    });\n    const reread = rereadWith({ tariff: \"A1-R\", \"fpa.month\": \"2026-03\", \"history.2025-04.units\": 114, \"history.2025-05.units\": 999 });\n    const v = await reconcile(read(), second, reread);\n    expect(reread).toHaveBeenCalledTimes(1);\n    expect(reread).toHaveBeenCalledWith([\n      { field: \"tariff\", candidates: [\"A1-R\", \"A1-B\"] },\n      { field: \"fpa.month\", candidates: [\"2026-02\", \"2026-03\"] },\n      { field: \"history.2025-04.units\", candidates: [141, 114] },\n      { field: \"history.2025-05.units\", candidates: [138, 183] },\n    ]);\n    expect(v.otherDisagreements.map((o) => [o.field, o.resolution, o.final])).toEqual([\n      [\"fpa.month\", \"reread\", \"2026-03\"],\n      [\"history.2025-04.units\", \"reread\", 114],\n      [\"history.2025-05.units\", \"null\", null],\n    ]);\n    expect(v.bill.fpa.month).toBe(\"2026-03\");\n    expect(v.bill.history.find((h) => h.month === \"2025-04\")!.units).toBe(114);\n    expect(v.bill.history.find((h) => h.month === \"2025-05\")!.units).toBeNull();\n  });\n\n  it(\"keeps the first read's net-metering flag when the re-read can't settle it\", async () => {\n    const second = read((r) => (r.net_metering_evidence = [{ kind: \"other\", text: \"solar\" }]));\n    const v = await reconcile(read(), second, rereadWith({}));\n    expect(v.bill.net_metered).toBe(false);\n    expect(v.otherDisagreements[0]).toMatchObject({ field: \"net_metered\", resolution: \"kept_first\" });\n  });\n\n  it(\"adds a history month that only the second read found, when the re-read confirms it\", async () => {\n    const first = read((r) => (r.history = r.history.filter((h) => !(h.month === \"Apr\" && h.year === \"2025\"))));\n    const v = await reconcile(first, read(), rereadWith({ \"history.2025-04.units\": 141 }));\n    expect(v.bill.history.find((h) => h.month === \"2025-04\")).toMatchObject({ units: 141 });\n    expect(v.bill.history.map((h) => h.month)).toEqual([...v.bill.history.map((h) => h.month)].sort());\n  });"
}
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/lib/reconcile.test.ts has been updated successfully.
```

</details>

<details><summary>🔧 Bash: Extend reconcile to non-Level-1 disputes; run tests</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/reconcile.ts'\ns=open(p).read()\ns=s.replace(''' * Pure apart from the injected re-reader, so it is unit-tested without the API.''',''' * Values outside Level 1 that Level 2 relies on (history cells, FPA amount and month,\n * the net-metering flag) are compared too. No check covers them, so a disagreement\n * goes straight to the same re-read call: a matching answer wins, otherwise `null`\n * (the net-metering flag can't be null: the first read is kept, flagged).\n *\n * Pure apart from the injected re-reader, so it is unit-tested without the API.''')\ns=s.replace('''export interface RereadRequest {\n  field: Level1Field;\n  candidates: [unknown, unknown];\n}\n\n/**\n * Returns a normalised Level 1 value per requested field: `null` means the model\n * found it not printed or unreadable; a missing key means no answer.\n */\nexport type Rereader = (requests: RereadRequest[]) => Promise<Partial<Record<Level1Field, unknown>>>;\n\nexport interface OtherDisagreement {\n  field: string;\n  first: unknown;\n  second: unknown;\n}''','''/** `field` is a Level 1 key, `fpa.amount`, `fpa.month`, `net_metered` or `history.YYYY-MM.<units|billed_amount|payment>`. */\nexport interface RereadRequest {\n  field: string;\n  candidates: [unknown, unknown];\n}\n\n/**\n * Returns a normalised value per requested field: `null` means the model found it\n * not printed or unreadable; a missing key means no answer.\n */\nexport type Rereader = (requests: RereadRequest[]) => Promise<Record<string, unknown>>;\n\nexport interface OtherDisagreement {\n  field: string;\n  first: unknown;\n  second: unknown;\n  final: unknown;\n  resolution: Exclude<Resolution, \"agreed\" | \"check\">;\n  reread?: unknown;\n  note?: string;\n}''')\ns=s.replace('''  /** Differences outside Level 1 (history, FPA, net metering), logged but not changed. */\n  otherDisagreements: OtherDisagreement[];''','''  /** Differences outside Level 1 (history, FPA, net metering) and how they were resolved. */\n  otherDisagreements: OtherDisagreement[];''')\ns=s.replace('''function otherDisagreements(a: Bill, b: Bill): OtherDisagreement[] {\n  const out: OtherDisagreement[] = [];\n  const add = (field: string, x: unknown, y: unknown) => {\n    if ((x ?? null) !== (y ?? null)) out.push({ field, first: x ?? null, second: y ?? null });\n  };''','''const HISTORY_FIELD = /^history\\\\.(\\\\d{4}-\\\\d{2})\\\\.(units|billed_amount|payment)$/;\n\nfunction otherDisputes(a: Bill, b: Bill): RereadRequest[] {\n  const out: RereadRequest[] = [];\n  const add = (field: string, x: unknown, y: unknown) => {\n    if ((x ?? null) !== (y ?? null)) out.push({ field, candidates: [x ?? null, y ?? null] });\n  };''')\ns=s.replace('''/** Apply resolved Level 1 values to the first read's bill so Level 2 sees the same numbers. */\nfunction patchBill(first: Extraction, second: Extraction, outcomes: FieldOutcome[]): Bill {\n  const bill = structuredClone(first.bill);''','''/** Apply resolved values outside Level 1 to the bill. */\nfunction patchOther(bill: Bill, second: Bill, outcomes: OtherDisagreement[]): void {\n  for (const o of outcomes) {\n    if (o.final === o.first) continue;\n    if (o.field === \"net_metered\") bill.net_metered = o.final as boolean;\n    else if (o.field === \"fpa.amount\") bill.fpa.amount = o.final as number | null;\n    else if (o.field === \"fpa.month\") {\n      bill.fpa.month = o.final as string | null;\n      bill.fpa.month_text = o.final === null ? null : o.final === o.second ? second.fpa.month_text : bill.fpa.month_text;\n    } else {\n      const [, month, col] = HISTORY_FIELD.exec(o.field)!;\n      let row = bill.history.find((h) => h.month === month);\n      if (!row) {\n        if (o.final === null) continue;\n        const text = second.history.find((h) => h.month === month)?.month_text ?? month;\n        row = { month, month_text: text, units: null, billed_amount: null, payment: null, status: null };\n        bill.history.push(row);\n    
… [4137 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
173:    else toReread.push({ field, candidates });
      Tests  14 passed (14)
```

</details>

### 🤖 Claude

All 14 pass. Now the live re-reader needs to accept these extra field names:

<details><summary>🔧 Bash: Extend reread normalisation; run tests, typecheck, lint</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/reread.ts'\ns=open(p).read()\ns=s.replace('''      field: z.enum(LEVEL1_KEYS as [Level1Field, ...Level1Field[]]),''','''      field: z.string().describe(\"The field name exactly as asked\"),''')\ns=s.replace('''/** Printed text → the normalised Level 1 value for that field. */\nexport function normaliseAnswer(a: Answer): unknown {\n  const p = a.printed;\n  switch (a.field) {''','''/** Printed text → the normalised value for that field (as a first read would give it). */\nexport function normaliseAnswer(a: Answer): unknown {\n  const p = a.printed;\n  const history = /^history\\\\.\\\\d{4}-\\\\d{2}\\\\.(units|billed_amount|payment)$/.exec(a.field);\n  if (history) return history[1] === \"units\" ? parseNumber(p) : parseAmount(p);\n  switch (a.field) {\n    case \"net_metered\":\n      return p != null && p.trim() !== \"\";\n    case \"fpa.month\":\n      return parseMonth(p);\n    case \"fpa.amount\":\n      return parseAmount(p);''')\ns=s.replace('''import type { Level1Field } from \"./checks\";\n''','')\ns=s.replace('''import { CHARGE_TYPES, LEVEL1_KEYS, PROVIDERS, TAX_TYPES } from \"./schema\";''','''import { CHARGE_TYPES, PROVIDERS, TAX_TYPES } from \"./schema\";''')\ns=s.replace('''  fields: Level1Field[];''','''  fields: string[];''')\ns=s.replace('''    const result: Partial<Record<Level1Field, unknown>> = {};''','''    const result: Record<string, unknown> = {};''')\ns=s.replace('''    \"The two reads disagree on these fields (values shown after normalisation: numbers without commas, credits negative, dates as YYYY-MM-DD):\",''','''    \"The two reads disagree on these fields (values shown after normalisation: numbers without commas, credits negative, dates as YYYY-MM-DD, months as YYYY-MM):\",''')\nopen(p,'w').write(s)\n\np='prompts/reread.md'\ns=open(p).read()\ns=s.replace('''- `previous_reading` / `current_reading`: the single printed meter reading; `null` if the bill prints several register rows or a meter change.''','''- `previous_reading` / `current_reading`: the single printed meter reading; `null` if the bill prints several register rows or a meter change.\n- `history.YYYY-MM.units` / `.billed_amount` / `.payment`: that month's cell in the bill's history table (`history.2026-02.units` = the units printed for Feb 2026, shown on the bill as e.g. `Feb26`, `FEB 26`, `02/26`). If the bill has two history tables, use the one that prints that column. Copy the cell as printed, with its sign.\n- `fpa.amount` / `fpa.month`: the fuel adjustment charged on this bill and the month it relates to, as printed (`FCA :Feb-26`, \"Total FPA\", the FPA note).\n- `net_metered`: in `printed`, copy the text that shows this is a net-metered (solar) connection, such as \"NET METERING CONNECTION\", customer type `NM`, a \"Net Metering Benefit\" line or export register rows; `null` if there is none.''')\nopen(p,'w').write(s)\nEOF\ncat >> lib/reread.test.ts <<'EOF'\n\ndescribe(\"normaliseAnswer outside Level 1\", () => {\n  it(\"history cells, FPA and the net-metering flag\", () => {\n    expect(a(\"history.2026-02.units\", \"116\")).toBe(116);\n    expect(a(\"history.2025-07.units\", \"-781\")).toBe(-781);\n    expect(a(\"history.2026-06.payment\", \"3,600\")).toBe(3600);\n    expect(a(\"history.2026-06.billed_amount\", null)).toBeNull();\n    expect(a(\"fpa.month\", \"Feb-26\")).toBe(\"2026-02\");\n    expect(a(\"fpa.amount\", \"-28\")).toBe(-28);\n    expect(a(\"net_metered\", \"NET METERING CONNECTION\")).toBe(true);\n    expect(a(\"net_metered\", null)).toBe(false);\n  });\n});\nEOF\nnpx vitest run 2>&1 | tail -4; npm run typecheck 2>&1 | grep -E \"error|✓\"; npm run lint 2>&1 | tail -3",
  "description": "Extend reread normalisation; run tests, typecheck, lint"
}
```

</details>

<details><summary>Result</summary>

```
Tests  184 passed (184)
   Start at  14:18:51
   Duration  1.62s (tests 51%, import 42%, transform 6%, worker 1%)

✓ Types generated successfully
> utility-bill-decoder@0.1.0 lint
> eslint
```

</details>

### 🤖 Claude

184 tests pass, typecheck and lint clean. Adding the non-Level-1 resolutions to the eval report, then running the clean and degraded evals together:

<details><summary>🔧 Bash: Report non-Level-1 resolutions in eval</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/eval.ts'\ns=open(p).read()\ns=s.replace('''      otherDisagreements: verifiedRuns.reduce((n, r) => n + r.verified!.reconciliation.otherDisagreements.length, 0),''','''      otherDisagreements: verifiedRuns.flatMap((r) => r.verified!.reconciliation.otherDisagreements.map((o) => ({ bill: r.score.bill_id, ...o }))),''')\ns=s.replace('''other disagreements logged ${verification.otherDisagreements}`);''','''values outside Level 1 disputed ${verification.otherDisagreements.length}`);''')\ns=s.replace('''    for (const f of lowOrMedium.filter((f) => f.resolution === \"agreed\"))''','''    for (const o of verification.otherDisagreements)\n      console.log(`  ${o.bill} ${o.field}: ${JSON.stringify(o.first)} vs ${JSON.stringify(o.second)} → ${o.resolution} ${JSON.stringify(o.final)}`);\n    for (const f of lowOrMedium.filter((f) => f.resolution === \"agreed\"))''')\nopen(p,'w').write(s)\nEOF\nnpm run typecheck 2>&1 | grep -E \"error|✓\"",
  "description": "Report non-Level-1 resolutions in eval"
}
```

</details>

<details><summary>Result</summary>

```
✓ Types generated successfully
```

</details>

<details><summary>🔧 Bash: Run clean and degraded verified evals</summary>

```
{
  "command": "(npm run eval -- --verify > .cache/eval-verify-clean.log 2>&1 &) ; npm run eval -- --verify --degrade > .cache/eval-verify-degraded.log 2>&1; sleep 1; cat .cache/eval-verify-clean.log | sed -n '/Run /,$p'; echo =====; sed -n '/Run /,$p' .cache/eval-verify-degraded.log",
  "description": "Run clean and degraded verified evals",
  "timeout": 600000
}
```

</details>

<a id="h9"></a>

<details><summary>Result</summary>

```
Run 2026-12-05-09-19_gpt-6.2-sol_high_verify: 8 bills

  KESC_0008                      first 39/39 → verified 39/39  19s
  KESC_0004                      first 39/39 → verified 39/39  21s
  IESCO_0004                     first 55/56 → verified 56/56  24s
  LESCO_0005                     first 53/53 → verified 53/53  26s
  LESCO_0006                     first 56/56 → verified 56/56  14s
  LESCO_netmeter_sample_2024-07  first 10/10 → verified 10/10  18s
  LESCO_netmeter_sample_2026-07  first 50/50 → verified 50/50  18s
  IESCO_netmeter_sample_2025-05  first 19/19 → verified 19/19  35s

Level 1 fields: 128/128 (100.0%)
All scored values (incl. history): 322/322 (100.0%)
Failed calls: 0

Verification: Level 1 first read 100.0% (128/128) → verified 100.0% (128/128)
  Resolutions: {"agreed":144}; re-read calls 3; values outside Level 1 disputed 5
  IESCO_0004 history.2026-02.units: 118 vs 116 → reread 116
  LESCO_0005 history.2025-07.units: -781 vs 781 → reread -781
  IESCO_netmeter_sample_2025-05 history.2024-06.units: 777 vs 727 → reread 727
  IESCO_netmeter_sample_2025-05 history.2024-12.units: null vs 64 → reread 64
  IESCO_netmeter_sample_2025-05 history.2025-01.units: null vs 67 → reread 67

By field (below 100%):

Mismatches:

Saved evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify.json (tokens in 49541, out 11403; avg 18.8s/bill)
=====
Run 2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded: 8 bills

  IESCO_0004                     first 3/56 → verified 3/56  9s
  LESCO_0006                     first 10/56 → verified 10/56  8s
  LESCO_0005                     first 20/53 → verified 24/53  29s  [sanctioned_load_kw:reread reading_date:reread issue_date:reread due_date:reread]
  KESC_0004                      first 25/39 → verified 24/39  37s  [issue_date:reread total_charges:reread total_taxes:reread]
  KESC_0008                      first 24/39 → verified 23/39  37s  [sanctioned_load_kw:reread charges:check total_charges:reread taxes:check total_taxes:reread]
  LESCO_netmeter_sample_2024-07  first 10/10 → verified 10/10  20s
  LESCO_netmeter_sample_2026-07  first 50/50 → verified 50/50  23s
  IESCO_netmeter_sample_2025-05  first 16/19 → verified 16/19  49s  [tariff:reread sanctioned_load_kw:reread charges:reread total_taxes:reread]

Level 1 fields: 82/128 (64.1%)
All scored values (incl. history): 160/322 (49.7%)
Failed calls: 0

Verification: Level 1 first read 60.9% (78/128) → verified 64.1% (82/128)
  Resolutions: {"agreed":128,"reread":14,"check"
… [14301 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Add mild/harsh degrade levels and run mild eval</summary>

```
{
  "command": "python3 - <<'EOF'\np='scripts/eval.ts'\ns=open(p).read()\ns=s.replace(''' *   npm run eval -- --verify --degrade             # same on degraded copies (blurred, low-res, tilted photos)''',''' *   npm run eval -- --verify --degrade mild        # same on degraded copies (mild | harsh: low-res, blurred, tilted photos)''')\ns=s.replace('''    degrade: { type: \"boolean\", default: false },''','''    degrade: { type: \"string\" },''')\ns=s.replace('''/**\n * A deterministic \"bad phone photo\": 45% resolution, slight blur, 1.5° tilt, heavy JPEG.\n * Stresses the reads so the effect of verification is measurable on bills that a\n * single read already gets right at full quality.\n */\nasync function degrade(img: Buffer): Promise<Buffer> {\n  const meta = await sharp(img).metadata();\n  return sharp(img)\n    .rotate()\n    .flatten({ background: \"#ffffff\" })\n    .resize(Math.round(meta.width! * 0.45))\n    .blur(0.8)\n    .rotate(1.5, { background: \"#ffffff\" })\n    .jpeg({ quality: 35 })\n    .toBuffer();\n}''','''/**\n * Deterministic \"bad phone photo\" copies, so the effect of verification is measurable\n * on bills that a single read already gets right at full quality.\n *   mild:  65% resolution, light blur, 1° tilt, JPEG q55\n *   harsh: 45% resolution, blur, 1.5° tilt, JPEG q35 (mostly unreadable)\n */\nconst DEGRADE = {\n  mild: { scale: 0.65, blur: 0.5, tilt: 1, quality: 55 },\n  harsh: { scale: 0.45, blur: 0.8, tilt: 1.5, quality: 35 },\n} as const;\n\nasync function degrade(img: Buffer, level: keyof typeof DEGRADE): Promise<Buffer> {\n  const d = DEGRADE[level];\n  const meta = await sharp(img).metadata();\n  return sharp(img)\n    .rotate()\n    .flatten({ background: \"#ffffff\" })\n    .resize(Math.round(meta.width! * d.scale))\n    .blur(d.blur)\n    .rotate(d.tilt, { background: \"#ffffff\" })\n    .jpeg({ quality: d.quality })\n    .toBuffer();\n}''')\ns=s.replace('''async function main() {\n  const goldens''','''async function main() {\n  if (args.degrade && !(args.degrade in DEGRADE)) throw new Error(`--degrade must be one of: ${Object.keys(DEGRADE).join(\", \")}`);\n  const goldens''')\ns=s.replace('''args.degrade && \"degraded\",''','''args.degrade && `degraded-${args.degrade}`,''')\ns=s.replace('''if (args.degrade) image = await degrade(image);''','''if (args.degrade) image = await degrade(image, args.degrade as keyof typeof DEGRADE);''')\ns=s.replace('''    degraded: args.degrade,''','''    degraded: args.degrade ?? null,''')\nopen(p,'w').write(s)\nEOF\nnpm run typecheck 2>&1 | grep -E \"error|✓\"; mv evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded.json evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded-harsh.json; npm run eval -- --verify --degrade mild 2>&1 | sed -n '/Run /,/By field/p'",
  "description": "Add mild/harsh degrade levels and run mild eval",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
✓ Types generated successfully
Run 2026-12-05-09-20_gpt-6.2-sol_high_verify_degraded-mild: 8 bills

  KESC_0008                      first 38/39 → verified 39/39  24s
  IESCO_0004                     first 9/56 → verified 12/56  27s  [tariff:reread due_date:reread previous_reading:reread current_reading:reread]
  KESC_0004                      first 38/39 → verified 39/39  29s
  LESCO_0005                     first 52/53 → verified 53/53  30s
  LESCO_netmeter_sample_2026-07  first 50/50 → verified 50/50  17s
  LESCO_netmeter_sample_2024-07  first 10/10 → verified 10/10  23s
  LESCO_0006                     first 27/56 → verified 29/56  34s  [reading_date:reread payable_after_due_date:check]
  IESCO_netmeter_sample_2025-05  first 19/19 → verified 19/19  34s  [sanctioned_load_kw:reread]

Level 1 fields: 117/128 (91.4%)
All scored values (incl. history): 251/322 (78.0%)
Failed calls: 0

Verification: Level 1 first read 90.6% (116/128) → verified 91.4% (117/128)
  Resolutions: {"agreed":137,"reread":6,"check":1}; re-read calls 7; values outside Level 1 disputed 32
  IESCO_0004 tariff: "A-1a(01)"✗ vs "A-1A(01)" → reread "A-1A(01)"✓
  IESCO_0004 due_date: "2026-10-08"✓ vs "2026-10-06" → reread "2026-10-08"✓
  IESCO_0004 previous_reading: null✗ vs 8301 → reread 8301✗
  IESCO_0004 current_reading: null✗ vs 8459 → reread 8459✗
  LESCO_0006 reading_date: "2026-08-26"✓ vs null → reread "2026-08-26"✓
  LESCO_0006 payable_after_due_date: 45263✓ vs 45265 → check 45263✓
  IESCO_netmeter_sample_2025-05 sanctioned_load_kw: null? vs 7 → reread 7?
  IESCO_0004 fpa.amount: null vs 247 → reread 247
  IESCO_0004 history.2026-07.payment: null vs 0 → reread 0
  IESCO_0004 history.2026-08.units: null vs 47 → reread 47
  KESC_0004 history.2026-04.units: 288 vs 298 → reread 298
  KESC_0008 history.2025-08.units: 208 vs 203 → reread 203
  LESCO_0005 history.2025-09.units: -142 vs 142 → reread -142
  LESCO_0005 history.2025-11.units: -440 vs null → reread -440
  LESCO_0005 history.2026-01.units: 359 vs null → reread 359
  LESCO_0005 history.2026-01.billed_amount: null vs -8052 → reread -8052
  LESCO_0005 history.2026-02.billed_amount: -6686 vs -6688 → reread -6686
  LESCO_0006 history.2025-09.units: 407 vs null → reread 407
  LESCO_0006 history.2025-10.units: 116 vs 240 → reread 240
  LESCO_0006 history.2025-11.units: null vs 166 → reread 166
  LESCO_0006 history.2025-12.units: 146 vs null → reread null
  LESCO_0006 history.2026-01.units: 124 vs 154 → reread 154
  LESCO_0006 history.2
… [1242 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Try re-reading from original image on mild degrade</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/verify.ts'\ns=open(p).read()\ns=s.replace('''  /** Called as soon as the first read is ready''','''  /** Image the targeted re-read crops from (default: enhanced). */\n  rereadImage?: \"original\" | \"enhanced\";\n  /** Called as soon as the first read is ready''')\ns=s.replace('''  const rereader = makeRereader(enhanced.buffer, { model: opts.rereadModel }, rereads);''','''  const rereadSource = opts.rereadImage === \"original\" ? image : enhanced.buffer;\n  const rereader = makeRereader(rereadSource, { model: opts.rereadModel }, rereads);''')\nopen(p,'w').write(s)\np='scripts/eval.ts'\ns=open(p).read()\ns=s.replace('''    degrade: { type: \"string\" },''','''    degrade: { type: \"string\" },\n    \"reread-image\": { type: \"string\" },''')\ns=s.replace('''? await verifyBill(image, { ...opts, extractModel: model })''','''? await verifyBill(image, { ...opts, extractModel: model, rereadImage: args[\"reread-image\"] as \"original\" | \"enhanced\" | undefined })''')\ns=s.replace('''`degraded-${args.degrade}`, args.label]''','''`degraded-${args.degrade}`, args[\"reread-image\"] && `reread-${args[\"reread-image\"]}`, args.label]''')\nopen(p,'w').write(s)\nEOF\nnpm run typecheck 2>&1 | grep -E \"error|✓\"; npm run eval -- --verify --degrade mild --reread-image original 2>&1 | sed -n '/Run /,/By field/p' | grep -v \"history\\.\" ",
  "description": "Try re-reading from original image on mild degrade",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
✓ Types generated successfully
Run 2026-12-05-09-22_gpt-6.2-sol_high_verify_degraded-mild_reread-original: 8 bills

  KESC_0008                      first 38/39 → verified 39/39  24s
  KESC_0004                      first 38/39 → verified 39/39  26s
  LESCO_0005                     first 52/53 → verified 53/53  27s
  IESCO_0004                     first 9/56 → verified 13/56  28s  [tariff:reread due_date:reread current_bill:reread]
  LESCO_netmeter_sample_2026-07  first 50/50 → verified 50/50  17s
  LESCO_netmeter_sample_2024-07  first 10/10 → verified 10/10  21s
  LESCO_0006                     first 25/56 → verified 32/56  28s  [reading_date:reread payable_after_due_date:check]
  IESCO_netmeter_sample_2025-05  first 19/19 → verified 19/19  37s  [sanctioned_load_kw:reread]

Level 1 fields: 117/128 (91.4%)
All scored values (incl. history): 255/322 (79.2%)
Failed calls: 0

Verification: Level 1 first read 90.6% (116/128) → verified 91.4% (117/128)
  Resolutions: {"agreed":138,"reread":5,"check":1}; re-read calls 6; values outside Level 1 disputed 34
  IESCO_0004 tariff: "A-1a(01)"✗ vs "A-1A(01)" → reread "A-1A(01)"✓
  IESCO_0004 due_date: "2026-10-08"✓ vs "2026-10-06" → reread "2026-10-08"✓
  IESCO_0004 current_bill: 3288✗ vs null → reread 3288✗
  LESCO_0006 reading_date: "2026-08-26"✓ vs null → reread "2026-08-26"✓
  LESCO_0006 payable_after_due_date: 45263✓ vs 45265 → check 45263✓
  IESCO_netmeter_sample_2025-05 sanctioned_load_kw: null? vs 7 → reread 7?

By field (below 100%):
```

</details>

<details><summary>🔧 Bash: Default re-read to original image; read READMEs</summary>

```
{
  "command": "sed -i '' 's|  /\\*\\* Image the targeted re-read crops from (default: enhanced). \\*/|  /** Image the targeted re-read crops from. Default `original`: the second read already used the enhanced copy, so the tie-breaker gets a different view. */|; s|const rereadSource = opts.rereadImage === \"original\" ? image : enhanced.buffer;|const rereadSource = opts.rereadImage === \"enhanced\" ? enhanced.buffer : image;|' lib/verify.ts && sed -i '' 's| \\*   enhanced image + zoomed crops ──► re-read (on dispute)   ─┘| *   original image + zoomed crops ──► re-read (on dispute)   ─┘|' lib/verify.ts && grep -n \"rereadSource\\|zoomed crops\\|Default .original\" lib/verify.ts && cat evals/README.md scripts/README.md && ls evals/results",
  "description": "Default re-read to original image; read READMEs"
}
```

</details>

<details><summary>Result</summary>

````
7: *   original image + zoomed crops ──► re-read (on dispute)   ─┘
27:  /** Image the targeted re-read crops from. Default `original`: the second read already used the enhanced copy, so the tie-breaker gets a different view. */
92:  const rereadSource = opts.rereadImage === "enhanced" ? enhanced.buffer : image;
93:  const rereader = makeRereader(rereadSource, { model: opts.rereadModel }, rereads);
# Evals

Extraction is measured against expected values (golden files), never against the scored test bills (record 006).

## Golden files

- `golden/*.json`: the 5 training bills.
- `../../context/research/golden/*.json`: the 3 net-metered research samples. They're kept out of git with the images, because one sample shows unredacted personal data.

Format (`lib/eval.ts` → `Golden`):

```json
{
  "bill_id": "KESC_0008",
  "image": "context/train/bills/KESC_0008.png",
  "notes": ["why hard fields have the values they have"],
  "level1": { "...": "Level 1 fields; only the keys present are scored" },
  "extra": { "net_metered": false, "fpa_month": "2026-02", "history": [{ "month": "2025-07", "units": 239 }] }
}
```

Values were drafted from the images by the coding assistant following records 005 and 008, then checked against the bills' own arithmetic. Cells that can't be read with certainty are left out rather than guessed.

## Running

```bash
npm run eval                                  # all golden bills
npm run eval -- --bills KESC_0008,LESCO_0006  # a subset
npm run eval -- --model gpt-6.2-astra --detail original
npm run eval -- --rescore .cache/eval/<run>   # re-score saved extractions after a golden-file fix
```

Each run prints per-bill scores, per-field accuracy and every mismatch, then saves a summary to `results/<run>.json`. Raw extractions go to `.cache/eval/<run>/` (git-ignored).

Notable results are recorded in [003](../docs/decisions/003-model-selection.md).
# Scripts

Local CLI commands, run with `tsx` through the npm scripts in `package.json`. They read `source/.env`.

- `eval.ts` (`npm run eval`): extraction eval on the golden bills. See `evals/README.md`.
- CSV generation: added in M5.
2026-12-05-08-52_gpt-6.2-sol_high.json
2026-12-05-08-54_gpt-6.2-sol_high.json
2026-12-05-08-54_gpt-6.2-sol_original.json
2026-12-05-08-55_gpt-6.1-terra_high_cmp.json
2026-12-05-08-55_gpt-6.2-astra_high_cmp.json
2026-12-05-08-55_gpt-6.2-sol_high_repeat.json
2026-12-05-09-16_gpt-6.2-sol_high_verify.json
2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded-harsh.json
20
… [275 more characters truncated]
````

</details>

### 🤖 Claude

Now the docs: record 004 (implementation notes and measured results), the evals and prompts READMEs, CLAUDE.md's eval command line, and the plan.

<details><summary>🔧 Bash: Update decision record 004 and READMEs</summary>

```
{
  "command": "rm evals/results/2026-12-05-09-16_gpt-6.2-sol_high_verify.json && cat >> docs/decisions/004-verification.md <<'EOF'\n\n## Implementation (M4, 2026-12-05)\n\n| Step | Code | Notes |\n|---|---|---|\n| Arithmetic checks | `lib/checks.ts` | 7 checks: charge lines → total, tax lines → total, current bill, payable within, payable after (highest late amount = payable + highest surcharge), readings → units, dates in order. ±1 tolerance (bills round printed totals). Layout detected from the extraction (KE / AMI / older, record 008). Older layout accepts current bill = charges + taxes − FPA (IESCO 2025 sample). KE net-metered bills skip the payable check. Calibrated on all 8 eval bills: no false failures. |\n| Enhanced image | `lib/image.ts` `enhanceImage` | Deskew by projection profile (recovers ±2–3.5° tilts on real bills to 0.1°; all current bills are already straight), contrast stretch, sharpen, upscale to ≥ 2,400 px. |\n| Second read | `lib/verify.ts` | Verification model on the enhanced image, **in parallel** with the first read, so latency stays ~20 s per bill. If one read fails, the other is used unverified (medium confidence) instead of failing the bill. |\n| Comparison and resolution | `lib/reconcile.ts` | Pure function with an injected re-reader (unit-tested without the API). Per disputed field: the value whose checks pass while the other's fail → else targeted re-read → else `null`. Lists can't be `null`: the first read is kept, low confidence. |\n| Targeted re-read | `lib/reread.ts`, `prompts/reread.md` | The bills have no coordinates, so \"zoomed crop\" = the whole page plus four enlarged, overlapping quadrant crops, with one narrow question per disputed field listing both reads as hints. One call per bill for all disputes. Uses the extraction model on the **original** image (the second read already used the enhanced copy). |\n| Beyond Level 1 | `lib/reconcile.ts` | History cells, FPA amount and month, and the net-metering flag feed Level 2 but have no checks, so disagreements go straight to the same re-read call: match → value, else `null` (net-metering flag: first read kept, flagged). |\n| Log | `VerifiedExtraction` | Both reads, every field's outcome (`agreed`, `check`, `reread`, `null`, `kept_first`), confidence (`high`, `medium`, `low`), notes, checks for each read and the final result, re-read calls with answers. An agreed value that fails a check keeps its value but drops to medium confidence. |\n\n## Results (M4)\n\n`npm run eval -- --verify [--degrade mild|harsh]` on the 8 eval bills. Degraded runs use deterministic \"bad phone photo\" copies (mild: 65% size, light blur, 1° tilt, JPEG q55; harsh: 45%, more blur, 1.5°, q35), because the clean bills don't stress the pipeline.\n\n| Images | Level 1, first read | Level 1, verified | All values, first read | All values, verified |\n|---|---|---|---|---|\n| Clean | 128/128 | 128/128 | 319/322 | **322/322** |\n| Mild degradation, re-read on enhanced | 116/128 | 117/128 | 241/322 | 251/322 |\n| Mild degradation, re-read on original (default) | 116/128 | 117/128 | 241/322 | 255/322 |\n| Harsh degradation | 78/128 | 82/128 | — | 160/322 |\n\nFindings:\n\n- On clean bills both reads agree on every Level 1 value; the gain is in history cells (IESCO_0004's three misread cells all fixed by re-read), which Level 2 relies on.\n- Verification never turned a correct Level 1 value wrong in these runs. Most gains are fields one read left `null` that the re-read confirmed, and value-vs-value disputes (tariff case, a due date, a late amount by check).\n- Under harsh degradation both models mostly return `null` instead of guessing, which is the intended behaviour.\n- **Known limits.** (1) A misread that keeps the arithmetic consistent passes the checks: on harsh KESC_0008, tax lines 29.47 + 520.15 still sum to the printed 569.62. (2) A value-vs-`null` dispute confirmed by the re-read can still be wrong on a very poor photo: on mild-degraded IESCO_0004, readings 8301/8459
… [1818 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
CLAUDE.md                                 |   2 +-
 source/docs/decisions/004-verification.md |  30 +++++++
 source/evals/README.md                    |   4 +
 source/lib/bill.ts                        |   2 +-
 source/lib/image.ts                       | 131 +++++++++++++++++++++++++++++
 source/prompts/README.md                  |   1 +
 source/scripts/eval.ts                    | 132 ++++++++++++++++++++++++++----
 7 files changed, 284 insertions(+), 18 deletions(-)
```

</details>

### 🤖 Claude

Updating PLAN.md, then a final full check and commit:

<details><summary>🔧 Bash: Tick PLAN, run tests/typecheck/lint, show status</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && date +%H:%M && python3 - <<'EOF'\np='PLAN.md'\ns=open(p).read()\ns=s.replace(\"| M4 | Verification: checks, second read, reconciliation | Sat 23:59 | ⬜ |\",\"| M4 | Verification: checks, second read, reconciliation | Sat 23:59 | ✅ |\")\ns=s.replace('''## M4 — Verification (record 004)\n\n- [ ] Arithmetic checks, including provider-specific current-bill rules\n- [ ] Image enhancement (deskew, sharpen, upscale) for the second read\n- [ ] Second read with the verification model; field-by-field comparison\n- [ ] Reconciliation: check-passing value → zoomed-crop re-read → `null`\n- [ ] Confidence and disagreement log stored with each result\n- [ ] Eval run: measure the gain over M3\n- [ ] Commit''','''## M4 — Verification (record 004) ✅\n\n- [x] Arithmetic checks, including provider-specific current-bill rules\n- [x] Image enhancement (deskew, sharpen, upscale) for the second read\n- [x] Second read with the verification model; field-by-field comparison\n- [x] Reconciliation: check-passing value → zoomed-crop re-read → `null`\n- [x] Confidence and disagreement log stored with each result\n- [x] Eval run: measure the gain over M3\n- [x] Commit''')\ns=s.replace('''Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\n''','''Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\n\n- **Sat 14:27**: M4 done. `lib/checks.ts` (7 checks, layout-aware, no false failures on the 8 eval bills), `enhanceImage` (deskew/contrast/sharpen/upscale), second read in parallel (~20 s/bill), `lib/reconcile.ts` (check → targeted re-read with zoomed quadrant crops → `null`), extended to history/FPA/net-metering values for Level 2; `prompts/reread.md` v1. Eval `--verify`: clean 128/128 Level 1, all values 319 → **322/322**; mild-degraded 116 → 117 Level 1, 241 → 255 all values; no correct Level 1 value turned wrong. Known limits in record 004. 199 tests pass. Next: M5 `generate`.\n''')\nopen(p,'w').write(s)\nEOF\ncd source && npx vitest run 2>&1 | grep -E \"Tests|Files\" && npm run typecheck 2>&1 | grep -E \"error|✓\" && npm run lint 2>&1 | grep -v \"^>\" | grep -v \"^$\"; git -C .. status --short",
  "description": "Tick PLAN, run tests/typecheck/lint, show status"
}
```

</details>

<details><summary>Result</summary>

```
14:23
 Test Files  12 passed (12)
      Tests  184 passed (184)
✓ Types generated successfully
 M CLAUDE.md
 M PLAN.md
 M source/docs/decisions/004-verification.md
 M source/evals/README.md
 M source/lib/bill.ts
 M source/lib/image.ts
 M source/prompts/README.md
 M source/scripts/eval.ts
?? source/evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify.json
?? source/evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded-harsh.json
?? source/evals/results/2026-12-05-09-20_gpt-6.2-sol_high_verify_degraded-mild.json
?? source/evals/results/2026-12-05-09-22_gpt-6.2-sol_high_verify_degraded-mild_reread-original.json
?? source/lib/checks.test.ts
?? source/lib/checks.ts
?? source/lib/image.test.ts
?? source/lib/reconcile.test.ts
?? source/lib/reconcile.ts
?? source/lib/reread.test.ts
?? source/lib/reread.ts
?? source/lib/verify.ts
?? source/prompts/reread.md
```

</details>

<details><summary>🔧 Bash: Fix log line and commit M4</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && sed -i '' 's/- \\*\\*Sat 14:27\\*\\*: M4 done/- **Sat 14:23**: M4 done/; s/Known limits in record 004. 199 tests pass./Known limits in record 004. 184 tests pass./' PLAN.md && grep -c '\"where\"' source/evals/results/*verify* ; git add -A && git commit -q -m \"M4: verification — arithmetic checks, enhanced second read, reconciliation with targeted re-reads\n\n- lib/checks.ts: 7 layout-aware arithmetic/consistency checks (KE, AMI, older layout), ±1 tolerance\n- lib/image.ts: enhanceImage (projection-profile deskew, contrast, sharpen, upscale) and zoomTiles\n- lib/verify.ts: first and second reads in parallel; falls back to one read if the other fails\n- lib/reconcile.ts: check-passing value → targeted re-read → null; also history, FPA, net-metering\n- lib/reread.ts + prompts/reread.md v1: page plus enlarged quadrant crops, one call per bill\n- eval --verify and --degrade mild|harsh; record 004 updated with results and known limits\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\" && git log --oneline -1",
  "description": "Fix log line and commit M4"
}
```

</details>

<details><summary>Result</summary>

```
source/evals/results/2026-12-05-09-22_gpt-6.2-sol_high_verify_degraded-mild_reread-original.json:0
source/evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify.json:0
source/evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded-harsh.json:0
source/evals/results/2026-12-05-09-20_gpt-6.2-sol_high_verify_degraded-mild.json:0
e570fb5 M4: verification — arithmetic checks, enhanced second read, reconciliation with targeted re-reads
```

</details>

### 🤖 Claude

M4 is done and committed (`e570fb5`), well ahead of the Sat 23:59 target. All 184 tests pass, and typecheck and lint are clean.

**What was built**
- **Arithmetic checks** (`lib/checks.ts`): seven checks that adapt to each bill layout (KE, IESCO/LESCO AMI, and the older layout):
  - charge lines and tax lines each add up to their totals
  - charges + taxes = current bill
  - payable within and after the due date
  - meter readings → units
  - dates in order

  They allow ±1 for rounding. On the 8 golden bills (5 training + 3 research samples) there are no false failures.
- **Second read** (`lib/verify.ts`): the verification model reads a cleaned-up copy of the image (straightened, sharpened, upscaled) at the same time as the first read, so a bill still takes about 20 s. If one read fails, the other is used and marked unverified instead of failing the bill.
- **Reconciliation** (`lib/reconcile.ts`): for each field the two reads disagree on, it takes the value that passes the checks. If no check decides, a targeted re-read looks again at the whole page plus four zoomed corners. If that doesn't match either read, the field becomes `null`.
  - Every field is logged with how it was resolved and a high/medium/low confidence.
  - I also apply this to history cells, the fuel adjustment and the net-metering flag. They aren't Level 1 fields, but Level 2 depends on them.

**Measured on the golden bills** (`npm run eval -- --verify`)

| Images | Level 1: first read → verified | All values: first read → verified |
|---|---|---|
| Clean | 128 → 128 of 128 | 319 → **322** of 322 |
| Mildly degraded copies | 116 → 117 of 128 | 241 → 255 of 322 |

On clean bills the gain is in history: the three misread cells on the blurry IESCO_0004 photo were all fixed. In these runs, verification never turned a correct Level 1 value wrong.

**Known limits** (written up in record 004):
- A misread that still adds up passes the checks. On a heavily degraded copy, two tax lines were misread but still summed to the printed total.
- When one read gives `null` and the other a value, the re-read usually confirms the right value (about 13 right, 3 wrong across runs). All 3 errors were on the same very poor photo, so I kept the rule.

**Decisions I made without asking:**
- **Re-reads cover history, fuel adjustment and net metering, not just Level 1 fields.** The evidence on IESCO_0004 justified it, and it costs nothing extra because it's the same re-read call.
- **The re-read uses the original image, not the enhanced copy.** It scored the same or slightly better, and it gives the tie-breaker a different view from the second read.
- **"Zoomed crop" means four enlarged corners of the page.** The model gives no positions for fields, so I can't crop to one field exactly.

Next is M5: the `generate` command that writes `output/level1.csv` for the 10 test bills.
