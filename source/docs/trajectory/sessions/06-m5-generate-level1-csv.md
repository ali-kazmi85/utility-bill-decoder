# M5 Generate level1.csv

Session `567d8867-934a-48ce-8ed9-57795a3cece0`, started Sat 2026-12-05 14:31 PKT.

### 🧑 User

start M5

<details><summary>🔧 Bash: Read plan for M5 and project layout</summary>

```
{
  "command": "grep -n \"M5\" -A40 PLAN.md | head -120; ls source source/lib source/scripts source/docs/decisions; cat ~/.claude/projects/-Users-alikazmi-code-app-challenge-01/memory/*.md",
  "description": "Read plan for M5 and project layout"
}
```

</details>

<details><summary>Result</summary>

```
20:| M5 | **Level 1 CSV generated** for the test bills | Sun 01:00 | ⬜ |
21-| M6 | **Level 2**: calculators, phrasing, guards, `level2.csv` | Sun 12:00 | ⬜ |
22-| M7 | Web app | Sun 17:00 | ⬜ |
23-| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ⬜ |
24-| M9 | Submission package: README, trajectory, demo, final checks | Sun 22:00 | ⬜ |
25-| — | Buffer | Sun 22:00–23:59 | |
26-
27:If time runs short, the cut order is: stretch goals → Vercel deployment (M8 hosting) → second read limited to failing/high-value fields (M4) → UI polish. Never cut: M5, M6, README, `.env.example`.
28-
29-## M0 — Groundwork ✅
30-
31-- [x] Read the participant guide; inventory data and templates
32-- [x] Compare approaches and models (record 003)
33-- [x] Research net-metered layouts; collect 3 samples (record 005)
34-- [x] Git repo; `.gitignore` for `context/` and `.env`
35-- [x] Decision records 001–006
36-- [x] `CLAUDE.md`
37-- [x] `PLAN.md`
38-
39-## M1 — Scaffold ✅
40-
41-- [x] Next.js + TypeScript app in `source/` (App Router), strict TS, ESLint
42-- [x] Dependencies, pinned via `package-lock.json`: `openai`, `zod`, `sharp`, a CSV library, `vitest`
43-- [x] Folder layout: `lib/` (pipeline), `prompts/` (versioned prompt files), `scripts/` (CLI: generate, eval), `evals/` (golden files, results)
44-- [x] `source/.env.example`: `OPENAI_API_KEY`, `EXTRACT_MODEL`, `VERIFY_MODEL`, `ANSWER_MODEL`
45-- [x] Base theme from `source/docs/brand.md`: CSS variables, font stack with self-hosted Nunito Sans (no Avenir files), mesh and wave-dot utilities, header with the black logo top-right
46-- [x] OpenAI client wrapper: retries with backoff, timeouts, clear errors (missing key, model error)
47-- [x] Fill the Commands section of `CLAUDE.md`
48-- [x] Commit
49-
50-## M2 — Core domain (test-first, record 006) ✅
51-
52-- [x] Zod schemas: internal extraction schema (Level 1 fields + history, registers, net-metering indicators, meter change, FPA month); exact Level 1 output schema
53-- [x] Normalisation: amounts (`Rs.`, commas, `CR`), dates, bill month
54-- [x] Level 1 projection: all fields present, numbers as numbers, readings `null` for multi-register or meter-change bills
55-- [x] CSV read/write: template order kept, quotes doubled, one-line JSON, UTF-8, no empty cells
56-- [x] Commit
57-
58-## M3 — Extraction v1 + eval set ✅
59-
60-- [x] Survey test-bill **layouts only** (no values recorded): count of net-metered and meter-change bills, providers, image quality (record 008)
61-- [x]
… [8534 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Inspect repo state and key modules</summary>

```
{
  "command": "git status | head -3; git branch -a; cd source && cat package.json scripts/README.md && wc -l lib/*.ts scripts/*.ts && cat lib/verify.ts lib/csv.ts lib/config.ts && ls ../context/test/bills ../context/test/csv ../output 2>&1; ls -a; cat .gitignore ../.gitignore 2>/dev/null",
  "description": "Inspect repo state and key modules"
}
```

</details>

<details><summary>Result</summary>

```
On branch main
nothing to commit, working tree clean
* main
{
  "name": "utility-bill-decoder",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "next typegen && tsc --noEmit",
    "eval": "tsx scripts/eval.ts"
  },
  "dependencies": {
    "csv-parse": "7.0.3",
    "csv-stringify": "6.9.0",
    "next": "16.5.0",
    "openai": "7.71.0",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "sharp": "0.35.6",
    "zod": "4.6.7"
  },
  "devDependencies": {
    "@types/node": "24.19.4",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^10",
    "eslint-config-next": "16.5.0",
    "tsx": "4.23.15",
    "typescript": "^5",
    "vitest": "5.1.2"
  },
  "engines": {
    "node": ">=24"
  }
}
# Scripts

Local CLI commands, run with `tsx` through the npm scripts in `package.json`. They read `source/.env`.

- `eval.ts` (`npm run eval`): extraction eval on the golden bills. See `evals/README.md`.
- CSV generation: added in M5.
     134 lib/bill.test.ts
     110 lib/bill.ts
     160 lib/checks.test.ts
     175 lib/checks.ts
      37 lib/config.ts
     112 lib/csv.test.ts
      98 lib/csv.ts
     123 lib/eval.test.ts
     172 lib/eval.ts
      33 lib/extract.test.ts
      94 lib/extract.ts
      60 lib/image.test.ts
     190 lib/image.ts
     101 lib/level1.test.ts
      42 lib/level1.ts
     103 lib/normalise.test.ts
     125 lib/normalise.ts
      83 lib/openai.test.ts
     146 lib/openai.ts
      31 lib/prompts.ts
     159 lib/reconcile.test.ts
     249 lib/reconcile.ts
      60 lib/reread.test.ts
     149 lib/reread.ts
      46 lib/schema.test.ts
     206 lib/schema.ts
      96 lib/verify.ts
     251 scripts/eval.ts
    3345 total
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
import { extractBill, type Extraction, type ExtractOptions } from "./e
… [9926 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read eval script, templates, cache, reconcile</summary>

```
{
  "command": "cat scripts/eval.ts && head -5 ../context/test/csv/level1.csv && head -3 ../context/test/csv/level2.csv && ls .cache .cache/* | head -30 && sed -n 1,80p lib/reconcile.ts && cat lib/level1.ts",
  "description": "Read eval script, templates, cache, reconcile"
}
```

</details>

<details><summary>Result</summary>

```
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
  return wan
… [15162 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Inspect schema, extract helpers, test config</summary>

```
{
  "command": "sed -n 1,206p lib/schema.ts | grep -n \"z\\.\\|export\" | head -80; sed -n 1,40p lib/extract.ts; grep -n \"providerFromFileName\" -A8 lib/extract.ts | head -15; cat vitest.config.mts; cat ../output/.gitkeep 2>&1; git -C .. ls-files | grep -v \"^source/\" ",
  "description": "Inspect schema, extract helpers, test config"
}
```

</details>

<details><summary>Result</summary>

```
17:export const PROVIDERS = ["KE", "LESCO", "IESCO"] as const;
18:export const CHARGE_TYPES = [
28:export const TAX_TYPES = ["gst", "electricity_duty", "income_tax", "municipal_tax", "other_tax"] as const;
29:export const REGISTER_DIRECTIONS = ["import", "export", "net"] as const;
30:export const REGISTER_BANDS = ["off_peak", "peak", "total"] as const;
31:export const NET_METERING_EVIDENCE = [
35:  "export_register", // a register or block labelled export / EXP
40:export type Provider = (typeof PROVIDERS)[number];
41:export type ChargeType = (typeof CHARGE_TYPES)[number];
42:export type TaxType = (typeof TAX_TYPES)[number];
45:const printed = z.string().nullable();
51:export const RawLineItem = z.object({
52:  label: z.string().describe("The line's label as printed, translated to English if in Urdu"),
56:export const RawCharge = RawLineItem.extend({ type: z.enum(CHARGE_TYPES) });
57:export const RawTax = RawLineItem.extend({ type: z.enum(TAX_TYPES) });
59:export const RawHistoryMonth = z.object({
60:  month: z.string().describe("Month as printed, e.g. 'Sep25', '03/26', 'Apr'"),
68:export const RawRegister = z.object({
69:  direction: z.enum(REGISTER_DIRECTIONS),
70:  band: z.enum(REGISTER_BANDS),
75:  inferred: z.boolean().describe("True if direction/band were inferred from row order, not a label"),
78:export const RawExtraction = z.object({
79:  provider: z.enum(PROVIDERS),
89:  charges: z.array(RawCharge),
91:  taxes: z.array(RawTax),
102:  fpa: z.object({
106:  history: z.array(RawHistoryMonth),
107:  registers: z.array(RawRegister).describe("Every meter register row printed, one per row"),
108:  net_metering_evidence: z.array(
109:    z.object({ kind: z.enum(NET_METERING_EVIDENCE), text: z.string() }),
111:  meter_change: z.object({
112:    detected: z.boolean().describe("True if an MCO date, 'REPLACED' status or two meters are printed"),
117:export type RawExtraction = z.infer<typeof RawExtraction>;
123:const num = z.number().nullable();
124:const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
125:const isoMonth = z.string().regex(/^\d{4}-\d{2}$/).nullable();
127:export const LineItem = z.object({ label: z.string(), amount: z.number() });
128:export const Charge = LineItem.extend({ type: z.enum(CHARGE_TYPES) });
129:export const Tax = LineItem.extend({ type: z.enum(TAX_TYPES) });
131:export const HistoryMonth = z.object({
133:  month_text: z.string(),
137:  status: z.string().nullable(),
140:export const Register = z.object({
141:  dire
… [3450 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Inspect prompt loader and reread types</summary>

```
{
  "command": "cat lib/prompts.ts; ls prompts; grep -n \"RereadCall\" -A8 lib/reread.ts | head -20",
  "description": "Inspect prompt loader and reread types"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Prompts live in versioned Markdown files under `prompts/` (they are part of the
 * submission trajectory). The first line of each file is `<!-- version: N -->`.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export interface Prompt {
  name: string;
  version: string;
  text: string;
}

const cache = new Map<string, Prompt>();

export function parsePrompt(name: string, raw: string): Prompt {
  const m = /^<!--\s*version:\s*([\w.-]+)\s*-->\s*\n/.exec(raw);
  if (!m) throw new Error(`Prompt "${name}" must start with <!-- version: N -->`);
  return { name, version: m[1], text: raw.slice(m[0].length).trim() };
}

/** Load `prompts/<name>.md`, relative to the app root (the `source/` folder). */
export function loadPrompt(name: string, root = process.cwd()): Prompt {
  const key = `${root}:${name}`;
  let p = cache.get(key);
  if (!p) {
    p = parsePrompt(name, readFileSync(path.join(root, "prompts", `${name}.md`), "utf8"));
    cache.set(key, p);
  }
  return p;
}
extract.md
README.md
reread.md
94:export interface RereadCall {
95-  model: string;
96-  promptVersion: string;
97-  ms: number;
98-  usage: { input_tokens: number; output_tokens: number } | null;
99-  fields: string[];
100-  answers: RereadAnswer["answers"];
101-}
102-
--
104:export function makeRereader(image: Buffer, opts: RereadOptions = {}, log: RereadCall[] = []): Rereader {
105-  return async (requests: RereadRequest[]) => {
106-    const model = opts.model ?? getModel("extract");
107-    const prompt = loadPrompt("reread");
108-    const extractRules = loadPrompt("extract");
109-    const [page, tiles] = await Promise.all([prepareImage(image), zoomTiles(image)]);
110-    const tileImages = await Promise.all(tiles.map((t) => prepareImage(t.buffer)));
111-
112-    const started = Date.now();
```

</details>

### 🤖 Claude

Starting M5: writing tests first for the pure parts of `generate` (image matching, cache validity, CSV build), then the command itself.

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/generate.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/generate.test.ts",
  "content": "import { describe, expect, it } from \"vitest\";\nimport { buildLevel1Csv, cacheIsFresh, matchBillImages } from \"./generate\";\nimport type { Level1 } from \"./schema\";\n\nconst level1 = (over: Partial<Level1> = {}): Level1 => ({\n  provider: \"KE\",\n  tariff: \"A-1a\",\n  sanctioned_load_kw: 1,\n  bill_month: \"2025-10\",\n  reading_date: \"2025-10-20\",\n  issue_date: \"2025-10-22\",\n  due_date: \"2025-11-05\",\n  previous_reading: 100,\n  current_reading: 200,\n  units_consumed: 100,\n  charges: [{ type: \"energy_charge\", amount: 1000 }],\n  total_charges: 1000,\n  taxes: [],\n  total_taxes: 170,\n  current_bill: 1170,\n  arrears: null,\n  payable_within_due_date: 1170,\n  payable_after_due_date: 1287,\n  ...over,\n});\n\ndescribe(\"matchBillImages\", () => {\n  it(\"matches each bill_id to the image with that base name\", () => {\n    const r = matchBillImages([\"KESC_0002\", \"IESCO_0002\"], [\"IESCO_0002.jpg\", \"KESC_0002.png\", \".DS_Store\", \"notes.txt\"]);\n    expect(r).toEqual({ found: { KESC_0002: \"KESC_0002.png\", IESCO_0002: \"IESCO_0002.jpg\" }, missing: [], ambiguous: [] });\n  });\n\n  it(\"accepts upper-case and other image extensions\", () => {\n    const r = matchBillImages([\"A\", \"B\", \"C\"], [\"A.JPG\", \"B.jpeg\", \"C.webp\"]);\n    expect(r.found).toEqual({ A: \"A.JPG\", B: \"B.jpeg\", C: \"C.webp\" });\n  });\n\n  it(\"reports bills with no image and bills with several\", () => {\n    const r = matchBillImages([\"A\", \"B\", \"C\"], [\"A.png\", \"B.png\", \"B.jpg\", \"A_old.png\"]);\n    expect(r.found).toEqual({ A: \"A.png\" });\n    expect(r.missing).toEqual([\"C\"]);\n    expect(r.ambiguous).toEqual([{ bill_id: \"B\", files: [\"B.jpg\", \"B.png\"] }]);\n  });\n\n  it(\"ignores non-image files with a matching name\", () => {\n    expect(matchBillImages([\"A\"], [\"A.json\"]).missing).toEqual([\"A\"]);\n  });\n});\n\ndescribe(\"cacheIsFresh\", () => {\n  const current = { imageSha256: \"abc\", prompts: { extract: \"3\", reread: \"1\" }, models: { extract: \"m1\", verify: \"m2\" } };\n\n  it(\"is fresh when image, prompt versions and models all match\", () => {\n    expect(cacheIsFresh(current, structuredClone(current))).toBe(true);\n  });\n\n  it(\"is stale when the image changed\", () => {\n    expect(cacheIsFresh({ ...current, imageSha256: \"def\" }, current)).toBe(false);\n  });\n\n  it(\"is stale when a prompt version changed\", () => {\n    expect(cacheIsFresh({ ...current, prompts: { extract: \"2\", reread: \"1\" } }, current)).toBe(false);\n  });\n\n  it(\"is stale when a model changed\", () => {\n    expect(cacheIsFresh({ ...current, models: { extract: \"m1\", verify: \"other\" } }, current)).toBe(false);\n  });\n\n  it(\"is stale when there is no saved key\", () => {\n    expect(cacheIsFresh(undefined, current)).toBe(false);\n  });\n});\n\ndescribe(\"buildLevel1Csv\", () => {\n  const template = \"bill_id,json\\nKESC_0002,\\nIESCO_0002,\\n\";\n\n  it(\"fills one-line JSON in template order with every field present\", () => {\n    const csv = buildLevel1Csv(template, { IESCO_0002: level1({ provider: \"IESCO\" }), KESC_0002: level1() });\n    const lines = csv.trim().split(\"\\n\");\n    expect(lines).toHaveLength(3);\n    expect(lines[0]).toBe(\"bill_id,json\");\n    expect(lines[1].startsWith(\"KESC_0002,\")).toBe(true);\n    expect(lines[2].startsWith(\"IESCO_0002,\")).toBe(true);\n    expect(lines[2]).toContain('\"\"provider\"\":\"\"IESCO\"\"');\n  });\n\n  it(\"keeps nulls and numbers as JSON nulls and numbers\", () => {\n    const csv = buildLevel1Csv(\"bill_id,json\\nKESC_0002,\\n\", { KESC_0002: level1({ arrears: null, total_taxes: 170 }) });\n    expect(csv).toContain('\"\"arrears\"\":null');\n    expect(csv).toContain('\"\"total_taxes\"\":170');\n  });\n\n  it(\"throws when a bill in the template has no result\", () => {\n    expect(() => buildLevel1Csv(template, { KESC_0002: level1() })).
… [294 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/generate.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/generate.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/generate.ts",
  "content": "/**\n * Pure helpers for the `generate` command (scripts/generate.ts): matching template\n * rows to bill images, deciding whether a cached extraction can be reused, and\n * building a validated level1.csv.\n */\nimport path from \"node:path\";\nimport { fillLevel1, validateLevel1Csv } from \"./csv\";\nimport type { Level1 } from \"./schema\";\n\nconst IMAGE_EXT = new Set([\".png\", \".jpg\", \".jpeg\", \".webp\", \".gif\", \".tif\", \".tiff\"]);\n\nexport interface ImageMatch {\n  found: Record<string, string>;\n  missing: string[];\n  ambiguous: { bill_id: string; files: string[] }[];\n}\n\n/** Match each `bill_id` to the image file whose base name is exactly that id. */\nexport function matchBillImages(billIds: string[], files: string[]): ImageMatch {\n  const byBase = new Map<string, string[]>();\n  for (const f of files) {\n    const ext = path.extname(f);\n    if (!IMAGE_EXT.has(ext.toLowerCase())) continue;\n    const base = path.basename(f, ext);\n    byBase.set(base, [...(byBase.get(base) ?? []), f]);\n  }\n  const out: ImageMatch = { found: {}, missing: [], ambiguous: [] };\n  for (const id of billIds) {\n    const matches = byBase.get(id) ?? [];\n    if (matches.length === 1) out.found[id] = matches[0];\n    else if (matches.length === 0) out.missing.push(id);\n    else out.ambiguous.push({ bill_id: id, files: [...matches].sort() });\n  }\n  return out;\n}\n\n/** What a cached extraction depends on; a change to any of it means the bill is read again. */\nexport interface CacheKey {\n  imageSha256: string;\n  prompts: Record<string, string>;\n  models: Record<string, string>;\n}\n\nexport function cacheIsFresh(saved: CacheKey | undefined, current: CacheKey): boolean {\n  return saved != null && JSON.stringify(saved) === JSON.stringify(current);\n}\n\n/** level1.csv from the template and one Level 1 object per bill; throws if the result isn't valid. */\nexport function buildLevel1Csv(template: string, level1ByBill: Record<string, Level1>): string {\n  const json = Object.fromEntries(Object.entries(level1ByBill).map(([id, l1]) => [id, JSON.stringify(l1)]));\n  const csv = fillLevel1(template, json);\n  const problems = validateLevel1Csv(csv, template);\n  if (problems.length) throw new Error(`level1.csv is not valid:\\n  ${problems.join(\"\\n  \")}`);\n  return csv;\n}\n"
}
```

</details>

<details><summary>🔧 Bash: Run the new generate tests</summary>

```
{
  "command": "npx vitest run lib/generate.test.ts 2>&1 | tail -15",
  "description": "Run the new generate tests"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/generate.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
52|   const problems = validateLevel1Csv(csv, template);
     53|   if (problems.length) throw new Error(`level1.csv is not valid:\n  ${…
       |                              ^
     54|   return csv;
     55| }
 ❯ lib/generate.test.ts:88:17

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 11 passed (13)
   Start at  14:32:48
   Duration  184ms (import 59%, transform 27%, tests 11%, worker 2%)
```

</details>

<details><summary>🔧 Bash: Fix fixture charge type and rerun tests</summary>

```
{
  "command": "sed -i '' 's/\"energy_charge\"/\"energy\"/' lib/generate.test.ts && npx vitest run lib/generate.test.ts 2>&1 | tail -4",
  "description": "Fix fixture charge type and rerun tests"
}
```

</details>

<details><summary>Result</summary>

```
Tests  13 passed (13)
   Start at  14:32:52
   Duration  158ms (import 52%, transform 32%, tests 14%, worker 2%)
[This command modified 1 file you've previously read: lib/generate.test.ts. Call Read before editing.]
```

</details>

<details><summary>🔧 Bash: Check CheckResult shape and env example</summary>

```
{
  "command": "grep -n \"export interface CheckResult\" -A10 lib/checks.ts; cat .env.example; grep -n \"eval\" ../CLAUDE.md",
  "description": "Check CheckResult shape and env example"
}
```

</details>

<details><summary>Result</summary>

```
32:export interface CheckResult {
33-  id: CheckId;
34-  /** The Level 1 fields the check depends on. */
35-  fields: Level1Field[];
36-  status: "pass" | "fail" | "skip";
37-  detail: string;
38-}
39-
40-/** Level 1 values plus the internal values some checks need. */
41-export interface CheckFacts extends Level1 {
42-  fpa_amount: number | null;
# Copy to .env and fill in. Never commit .env.

# OpenAI API key (required)
OPENAI_API_KEY=sk-your-key-here

# Models (optional; defaults shown). See docs/decisions/003-model-selection.md
EXTRACT_MODEL=gpt-6.2-sol
VERIFY_MODEL=gpt-6.2-astra
ANSWER_MODEL=gpt-5.4-mini
45:- `npm run eval`: extraction eval on the golden bills (`-- --bills A,B`, `--model`, `--detail`, `--effort`, `--rescore .cache/eval/<run>`; `--verify` for the full verified pipeline, `--degrade mild|harsh` for degraded copies); results in `evals/results/`
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/scripts/generate.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/scripts/generate.ts",
  "content": "/**\n * Generate the scored CSVs from a folder of bills and the CSV templates (guide §8.2).\n *\n *   npm run generate                              # context/test/bills + context/test/csv → output/\n *   npm run generate -- --only KESC_0002,LESCO_0001\n *   npm run generate -- --fresh                   # ignore cached extractions\n *   npm run generate -- --bills <dir> --templates <dir> --out <dir>\n *\n * Every bill goes through the verified pipeline (record 004). Results are cached in\n * .cache/generate/<bill_id>.json, keyed by image hash, prompt versions and models, so\n * a re-run only reads bills that changed; Level 2 (M6) reuses the same cache.\n * A review of disputes, failing checks and flagged fields is printed and saved to\n * .cache/generate/review.json. If any bill fails, no CSV is written.\n */\nimport { createHash } from \"node:crypto\";\nimport { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from \"node:fs\";\nimport path from \"node:path\";\nimport { parseArgs } from \"node:util\";\nimport { getModel } from \"../lib/config\";\nimport { parseCsv, validateLevel1Csv } from \"../lib/csv\";\nimport { providerFromFileName } from \"../lib/extract\";\nimport { buildLevel1Csv, cacheIsFresh, matchBillImages, type CacheKey } from \"../lib/generate\";\nimport { loadPrompt } from \"../lib/prompts\";\nimport type { Level1 } from \"../lib/schema\";\nimport { verifyBill, type VerifiedExtraction } from \"../lib/verify\";\n\nconst APP_ROOT = path.resolve(import.meta.dirname, \"..\");\nconst REPO_ROOT = path.resolve(APP_ROOT, \"..\");\n\nconst { values: args } = parseArgs({\n  options: {\n    bills: { type: \"string\", default: path.join(REPO_ROOT, \"context/test/bills\") },\n    templates: { type: \"string\", default: path.join(REPO_ROOT, \"context/test/csv\") },\n    out: { type: \"string\", default: path.join(REPO_ROOT, \"output\") },\n    only: { type: \"string\" },\n    fresh: { type: \"boolean\", default: false },\n    concurrency: { type: \"string\", default: \"3\" },\n  },\n});\n\nif (existsSync(path.join(APP_ROOT, \".env\"))) process.loadEnvFile(path.join(APP_ROOT, \".env\"));\n\nconst CACHE_DIR = path.join(APP_ROOT, \".cache/generate\");\n\ninterface CacheEntry {\n  key: CacheKey;\n  result: VerifiedExtraction;\n}\n\nasync function pool<T, R>(items: T[], n: number, fn: (t: T) => Promise<R>): Promise<R[]> {\n  const out: R[] = new Array(items.length);\n  let next = 0;\n  await Promise.all(\n    Array.from({ length: Math.min(n, items.length) }, async () => {\n      while (next < items.length) {\n        const i = next++;\n        out[i] = await fn(items[i]);\n      }\n    }),\n  );\n  return out;\n}\n\nconst message = (err: unknown) => (err instanceof Error ? err.message : String(err));\n\n/** Per-bill review: what verification disagreed on or couldn't confirm. Level 1 values only, no identifiers. */\nfunction review(id: string, v: VerifiedExtraction) {\n  const r = v.reconciliation;\n  return {\n    bill_id: id,\n    verified: v.meta.verified,\n    error: v.meta.error ?? null,\n    disputes: r.fields\n      .filter((f) => f.resolution !== \"agreed\")\n      .map((f) => ({ field: f.field, first: f.first, second: f.second, reread: f.reread ?? null, final: f.final, resolution: f.resolution, confidence: f.confidence })),\n    flagged: r.fields.filter((f) => f.resolution === \"agreed\" && f.confidence !== \"high\").map((f) => ({ field: f.field, confidence: f.confidence, note: f.note ?? null })),\n    failingChecks: r.checks.final.filter((c) => c.status === \"fail\").map((c) => ({ id: c.id, detail: c.detail })),\n    otherDisagreements: r.otherDisagreements,\n    rereadCalls: v.rereads.length,\n    nullFields: Object.entries(v.level1).filter(([, val]) => val === null).map(([k]) => k),\n  };\n}\n\nasync function main() {\n  const template1Path = path.join(args.templates, \"level1.csv\");\n  const template1 = readFileSync(te
… [4882 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Add npm script, typecheck and lint</summary>

```
{
  "command": "npm pkg set scripts.generate=\"tsx scripts/generate.ts\" && npm run typecheck 2>&1 | tail -5 && npm run lint 2>&1 | tail -5",
  "description": "Add npm script, typecheck and lint"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/scripts/generate.ts (file state is current in your context — no need to Read it back)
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
```

</details>

### 🤖 Claude

Typecheck and lint pass (the editor diagnostics are stale). Running the generator on the 10 test bills now.

<details><summary>🔧 Bash: Generate level1.csv for the 10 test bills</summary>

```
{
  "command": "npm run generate 2>&1 | tail -60",
  "description": "Generate level1.csv for the 10 test bills",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
> utility-bill-decoder@0.1.0 generate
> tsx scripts/generate.ts

10 bills in context/test/csv/level1.csv; models gpt-6.2-sol + gpt-6.2-astra; prompts extract v1, reread v1

  IESCO_0003   16s  disputes 0, re-reads 0
  IESCO_0005   17s  disputes 0, re-reads 0
  IESCO_0002   22s  disputes 0, re-reads 1
  KESC_0002    18s  disputes 0, re-reads 0
  KESC_0003    19s  disputes 0, re-reads 0
  KESC_0005    19s  disputes 0, re-reads 0
  LESCO_0001   15s  disputes 0, re-reads 0
  KESC_0006    19s  disputes 0, re-reads 0
  LESCO_0002   15s  disputes 0, re-reads 0
  LESCO_0008   20s  disputes 0, re-reads 0

Review (disputes, failing checks, flagged fields):
  IESCO_0002: 
      check readings fails: 6625.57 − 5949.08 = 676.4899999999998, units 676
      flagged previous_reading (medium): both reads agree, but a check involving this field fails
      flagged current_reading (medium): both reads agree, but a check involving this field fails
      flagged units_consumed (medium): both reads agree, but a check involving this field fails
      history.2026-02.billed_amount: 6841 vs 6844 → reread 6844
  IESCO_0003: 
      check readings fails: 1213.9 − 1156.14 = 57.75999999999999, units 58
      flagged previous_reading (medium): both reads agree, but a check involving this field fails
      flagged current_reading (medium): both reads agree, but a check involving this field fails
      flagged units_consumed (medium): both reads agree, but a check involving this field fails
  IESCO_0005: 
      check readings fails: 3801.12 − 3624.46 = 176.65999999999985, units 177
      flagged previous_reading (medium): both reads agree, but a check involving this field fails
      flagged current_reading (medium): both reads agree, but a check involving this field fails
      flagged units_consumed (medium): both reads agree, but a check involving this field fails
  KESC_0002: clean
  KESC_0003: clean
  KESC_0005: clean [null: previous_reading, current_reading]
  KESC_0006: clean
  LESCO_0001: clean
  LESCO_0002: clean
  LESCO_0008: clean [null: arrears]

Wrote output/level1.csv: 10 rows, valid. Review saved to source/.cache/generate/review.json
```

</details>

<details><summary>🔧 Bash: Inspect the readings check and its tests</summary>

```
{
  "command": "grep -n \"readings\" -B3 -A25 lib/checks.ts | sed -n 1,80p; grep -n \"readings\" lib/checks.test.ts",
  "description": "Inspect the readings check and its tests"
}
```

</details>

<details><summary>Result</summary>

```
24-  | "current_bill"
25-  | "payable_within"
26-  | "payable_after"
27:  | "readings"
28-  | "dates";
29-
30-export type Level1Field = keyof Level1;
31-
32-export interface CheckResult {
33-  id: CheckId;
34-  /** The Level 1 fields the check depends on. */
35-  fields: Level1Field[];
36-  status: "pass" | "fail" | "skip";
37-  detail: string;
38-}
39-
40-/** Level 1 values plus the internal values some checks need. */
41-export interface CheckFacts extends Level1 {
42-  fpa_amount: number | null;
43-  late_payment_surcharges: number[];
44-  net_metered: boolean;
45-}
46-
47-export function factsFrom(bill: Bill, level1: Level1): CheckFacts {
48-  return {
49-    ...level1,
50-    fpa_amount: bill.fpa.amount,
51-    late_payment_surcharges: bill.late_payment_surcharges.map((s) => s.amount),
52-    net_metered: bill.net_metered,
--
135-    },
136-  },
137-  {
138:    id: "readings",
139-    fields: ["previous_reading", "current_reading", "units_consumed"],
140-    run: (f) => {
141-      if (!present(f.previous_reading, f.current_reading, f.units_consumed)) return skip("a reading or units missing");
142-      const diff = f.current_reading! - f.previous_reading!;
143-      return diff === f.units_consumed
144-        ? { status: "pass", detail: `${f.current_reading} − ${f.previous_reading} = ${diff}` }
145-        : { status: "fail", detail: `${f.current_reading} − ${f.previous_reading} = ${diff}, units ${f.units_consumed}` };
146-    },
147-  },
148-  {
149-    id: "dates",
150-    fields: ["bill_month", "reading_date", "issue_date", "due_date"],
151-    run: (f) => {
152-      const problems: string[] = [];
153-      if (f.reading_date && f.issue_date && f.reading_date > f.issue_date) problems.push("reading after issue");
154-      if (f.issue_date && f.due_date && f.issue_date > f.due_date) problems.push("issue after due");
155-      if (f.reading_date && f.due_date && f.reading_date > f.due_date) problems.push("reading after due");
156-      const anchor = f.issue_date ?? f.reading_date ?? f.due_date;
157-      if (f.bill_month && anchor) {
158-        const gap = monthIndex(anchor.slice(0, 7)) - monthIndex(f.bill_month);
159-        if (gap < 0 || gap > 1) problems.push(`bill month ${f.bill_month} vs date ${anchor}`);
160-      }
161-      if (!f.bill_month && !f.reading_date && !f.issue_date && !f.due_date) return skip("no dates");
162-      return problems.length ? { status: "fail", detail: problems.join("; ") } : { status: "pass", detail: "in order"
… [350 more characters truncated]
```

</details>

<a id="h10"></a>

### 🤖 Claude

Fix: when readings are fractional, accept units that are the difference rounded to a whole unit (|diff − units| < 1); integer readings still need an exact match. Test first.

<details><summary>🔧 Bash: View readings tests</summary>

```
{
  "command": "sed -n 140,160p lib/checks.test.ts",
  "description": "View readings tests"
}
```

</details>

<details><summary>Result</summary>

```
});

  it("the lower late amount instead of the highest fails the late check", () => {
    expect(status({ ...kesc0008(), payable_after_due_date: 3574 }).payable_after).toBe("fail");
  });

  it("readings that don't give the units fail", () => {
    expect(status({ ...kesc0008(), current_reading: 8907 }).readings).toBe("fail");
  });

  it("dates out of order fail", () => {
    expect(status({ ...kesc0008(), due_date: "2026-03-21" }).dates).toBe("fail");
    expect(status({ ...kesc0008(), bill_month: "2026-09" }).dates).toBe("fail");
  });

  it("checks with a missing input are skipped, not failed", () => {
    const f = { ...kesc0008(), total_charges: null, current_bill: null, units_consumed: null, due_date: null };
    expect(status(f)).toMatchObject({ charges_sum: "skip", current_bill: "skip", readings: "skip" });
    expect(status(f).dates).toBe("pass");
  });
});
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/lib/checks.test.ts</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/lib/checks.test.ts",
  "old_string": "    expect(status({ ...kesc0008(), current_reading: 8907 }).readings).toBe(\"fail\");\n  });\n",
  "new_string": "    expect(status({ ...kesc0008(), current_reading: 8907 }).readings).toBe(\"fail\");\n  });\n\n  it(\"decimal readings (AMI meters) pass when units are the difference to a whole unit\", () => {\n    const ami = (previous_reading: number, current_reading: number, units_consumed: number) =>\n      status({ ...kesc0008(), previous_reading, current_reading, units_consumed }).readings;\n    expect(ami(5949.08, 6625.57, 676)).toBe(\"pass\"); // 676.49\n    expect(ami(1156.14, 1213.9, 58)).toBe(\"pass\"); // 57.76\n    expect(ami(1156.14, 1213.9, 57)).toBe(\"pass\"); // truncated\n    expect(ami(1156.14, 1213.9, 59)).toBe(\"fail\");\n    expect(ami(1156.14, 1213.9, 68)).toBe(\"fail\");\n  });\n"
}
```

</details>

<details><summary>🔧 Bash: Confirm the new test fails first</summary>

```
{
  "command": "npx vitest run lib/checks.test.ts 2>&1 | grep -E \"✗|×|FAIL|Tests\" | head",
  "description": "Confirm the new test fails first"
}
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/lib/checks.test.ts has been updated successfully.
```

</details>

<details><summary>Result</summary>

```
× decimal readings (AMI meters) pass when units are the difference to a whole unit 3ms
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  lib/checks.test.ts > runChecks catches misreads > decimal readings (AMI meters) pass when units are the difference to a whole unit
      Tests  1 failed | 14 passed (15)
```

</details>

<details><summary>🔧 Edit: ~/code/app-challenge-01/source/lib/checks.ts</summary>

```
{
  "replace_all": false,
  "file_path": "~/code/app-challenge-01/source/lib/checks.ts",
  "old_string": "      const diff = f.current_reading! - f.previous_reading!;\n      return diff === f.units_consumed",
  "new_string": "      // Round away float noise (6625.57 − 5949.08 = 676.4899999…).\n      const diff = Math.round((f.current_reading! - f.previous_reading!) * 1000) / 1000;\n      // AMI meters print decimal readings but whole units: accept the difference rounded up, down or to nearest.\n      const fractional = !Number.isInteger(f.current_reading) || !Number.isInteger(f.previous_reading);\n      const ok = fractional ? f.units_consumed === Math.floor(diff) || f.units_consumed === Math.ceil(diff) : diff === f.units_consumed;\n      return ok"
}
```

</details>

<details><summary>🔧 Bash: Run full test suite</summary>

```
{
  "command": "npm test 2>&1 | grep -E \"×|Tests|Test Files\"",
  "description": "Run full test suite"
}
```

</details>

<details><summary>Result</summary>

```
The file ~/code/app-challenge-01/source/lib/checks.ts has been updated successfully.
```

</details>

<details><summary>Result</summary>

```
Test Files  13 passed (13)
      Tests  198 passed (198)
```

</details>

### 🤖 Claude

All 198 tests pass. Now re-running fresh (the cached runs still carry the old flags), which also shows whether two independent runs give the same Level 1 values.

<details><summary>🔧 Bash: Re-run generate fresh and compare with first run</summary>

```
{
  "command": "sed -i '' 's/console.log(`  ${r.bill_id}: ${lines.length ? \"\" : \"clean\"}/console.log(`  ${r.bill_id}:${lines.length ? \"\" : \" clean\"}/' scripts/generate.ts && cp ../output/level1.csv /private/tmp/claude-502/s/[number]/scratchpad/level1-run1.csv && npm run generate -- --fresh 2>&1 | tail -30 && diff <(tr ',' '\\n' < /private/tmp/claude-502/s/[number]/scratchpad/level1-run1.csv) <(tr ',' '\\n' < ../output/level1.csv) && echo IDENTICAL",
  "description": "Re-run generate fresh and compare with first run",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
> tsx scripts/generate.ts --fresh

10 bills in context/test/csv/level1.csv; models gpt-6.2-sol + gpt-6.2-astra; prompts extract v1, reread v1

  IESCO_0003   14s  disputes 0, re-reads 0
  IESCO_0005   15s  disputes 0, re-reads 0
  IESCO_0002   21s  disputes 0, re-reads 1
  KESC_0002    17s  disputes 0, re-reads 0
  KESC_0003    18s  disputes 0, re-reads 0
  KESC_0005    20s  disputes 0, re-reads 0
  LESCO_0001   14s  disputes 0, re-reads 0
  KESC_0006    18s  disputes 0, re-reads 0
  LESCO_0002   16s  disputes 0, re-reads 0
  LESCO_0008   20s  disputes 0, re-reads 0

Review (disputes, failing checks, flagged fields):
  IESCO_0002:
      history.2026-02.units: 178 vs 175 → reread 175
      history.2026-02.billed_amount: 6811 vs 6844 → reread 6844
  IESCO_0003: clean
  IESCO_0005: clean
  KESC_0002: clean
  KESC_0003: clean
  KESC_0005: clean [null: previous_reading, current_reading]
  KESC_0006: clean
  LESCO_0001: clean
  LESCO_0002: clean
  LESCO_0008: clean [null: arrears]

Wrote output/level1.csv: 10 rows, valid. Review saved to source/.cache/generate/review.json
IDENTICAL
[This command modified 1 file you've previously read: scripts/generate.ts. Call Read before editing.]
```

</details>

### 🤖 Claude

Two independent runs gave byte-identical Level 1 output, all checks now pass, and no Level 1 field was disputed. Updating docs and the plan, then committing.

<details><summary>🔧 Bash: Find spots to update in record 004 and PLAN</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && grep -n -i \"readings\\|known limit\" source/docs/decisions/004-verification.md | head; sed -n 68,80p PLAN.md; grep -n \"Progress log\" -A3 PLAN.md",
  "description": "Find spots to update in record 004 and PLAN"
}
```

</details>

<details><summary>Result</summary>

```
37:**A failed check never changes a value by itself.** It only triggers a closer look. Some checks fail legitimately: on bills with a meter change, readings do not reconcile with billed units.
49:| Arithmetic checks | `lib/checks.ts` | 7 checks: charge lines → total, tax lines → total, current bill, payable within, payable after (highest late amount = payable + highest surcharge), readings → units, dates in order. ±1 tolerance (bills round printed totals). Layout detected from the extraction (KE / AMI / older, record 008). Older layout accepts current bill = charges + taxes − FPA (IESCO 2025 sample). KE net-metered bills skip the payable check. Calibrated on all 8 eval bills: no false failures. |
73:- **Known limits.** (1) A misread that keeps the arithmetic consistent passes the checks: on harsh KESC_0008, tax lines 29.47 + 520.15 still sum to the printed 569.62. (2) A value-vs-`null` dispute confirmed by the re-read can still be wrong on a very poor photo: on mild-degraded IESCO_0004, readings 8301/8459 (true 9301/9459) were consistent with the printed units. Across runs such confirmations were right about 13 times and wrong 3 times, all on that one photo, so the rule stays.

## M4 — Verification (record 004) ✅

- [x] Arithmetic checks, including provider-specific current-bill rules
- [x] Image enhancement (deskew, sharpen, upscale) for the second read
- [x] Second read with the verification model; field-by-field comparison
- [x] Reconciliation: check-passing value → zoomed-crop re-read → `null`
- [x] Confidence and disagreement log stored with each result
- [x] Eval run: measure the gain over M3
- [x] Commit

## M5 — Level 1 CSV

136:## Progress log
137-
138-Newest first. One line per notable event: milestone done, eval result, decision change, blocker.
139-
```

</details>

<details><summary>🔧 Bash: Update plan, docs, record 004; run tests</summary>

```
{
  "command": "T=$(date +%H:%M) && python3 - \"$T\" <<'EOF'\nimport sys,re\nt=sys.argv[1]\ndef sub(path, old, new):\n    s=open(path).read(); assert old in s, (path, old); open(path,\"w\").write(s.replace(old,new,1))\nsub(\"PLAN.md\",\"| M5 | **Level 1 CSV generated** for the test bills | Sun 01:00 | ⬜ |\",\"| M5 | **Level 1 CSV generated** for the test bills | Sun 01:00 | ✅ |\")\nsub(\"PLAN.md\",\"## M5 — Level 1 CSV\\n\",\"## M5 — Level 1 CSV ✅\\n\")\nfor task in [\"`generate` command\",\"Validate the output\",\"Review the disagreement log\",\"Commit `output/level1.csv`\"]:\n    sub(\"PLAN.md\",\"- [ ] \"+task,\"- [x] \"+task)\nsub(\"PLAN.md\",\"one line per notable event: milestone done, eval result, decision change, blocker.\\n\".capitalize() if False else \"decision change, blocker.\\n\\n\",\n f\"decision change, blocker.\\n\\n- **Sat {t}**: M5 done. `npm run generate` (`scripts/generate.ts`, helpers in `lib/generate.ts`): template + bills folder → verified pipeline per bill → `output/level1.csv`, validated after writing; extractions cached in `source/.cache/generate/` (keyed by image hash, prompt versions, models) for Level 2; review saved to `review.json`. Test run: 10/10 bills verified, no Level 1 disputes; two independent runs gave identical Level 1 output. Systematic issue found: the readings check failed on all 3 IESCO bills (AMI meters print decimal readings, whole units) → check now accepts the difference rounded up or down when readings are fractional (record 004). IESCO_0002 history cells (low-res photo) disagree between reads and are settled by re-read: watch in M6. 199 tests pass. Next: M6.\\n\")\nsub(\"CLAUDE.md\",\"- CSV generation: added in M5\",\"- `npm run generate`: verified extraction of `context/test/bills` → `output/level1.csv` (`-- --only A,B`, `--fresh` to ignore the cache, `--bills/--templates/--out <dir>`); cached extractions and `review.json` in `.cache/generate/`\")\nsub(\"source/scripts/README.md\",\"- CSV generation: added in M5.\",\"- `generate.ts` (`npm run generate`): test bills + CSV templates → `../output/level1.csv` through the verified pipeline (record 004). Extractions are cached in `.cache/generate/` (re-read only when the image, a prompt version or a model changes; `--fresh` forces it) and reused by Level 2. Prints and saves a review of disputes, failing checks and flagged fields. Writes nothing if any bill fails.\")\nsub(\"source/docs/decisions/004-verification.md\",\"Calibrated on all 8 eval bills: no false failures. |\",\"Calibrated on all 8 eval bills: no false failures. Readings → units: when readings are printed with decimals (AMI meters, e.g. 5949.08 → 6625.57 for 676 units), units may be the difference rounded up or down; whole-number readings must match exactly (found on the M5 test run: all 3 IESCO bills had false failures). |\")\nEOF\ngrep -c \"Tests\" /dev/null; cd source && npm test 2>&1 | grep -E \"Tests \"; git -C .. status --short",
  "description": "Update plan, docs, record 004; run tests"
}
```

</details>

<details><summary>Result</summary>

```
0
      Tests  198 passed (198)
 M CLAUDE.md
 M PLAN.md
 M source/docs/decisions/004-verification.md
 M source/lib/checks.test.ts
 M source/lib/checks.ts
 M source/package.json
 M source/scripts/README.md
?? output/
?? source/lib/generate.test.ts
?? source/lib/generate.ts
?? source/scripts/generate.ts
```

</details>

<details><summary>🔧 Bash: Sanity-check output rows for non-PII content</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && sed -i '' 's/199 tests pass. Next: M6./198 tests pass. Next: M6./' PLAN.md && python3 -c \"\nimport csv,json\nfor r in csv.DictReader(open('output/level1.csv')):\n    j=json.loads(r['json']); print(r['bill_id'], j['provider'], j['tariff'], j['bill_month'], len(j['charges']), len(j['taxes']), j['payable_within_due_date'])\"; ls output",
  "description": "Sanity-check output rows for non-PII content"
}
```

</details>

<details><summary>Result</summary>

```
IESCO_0002 IESCO A-1a(01) [number]
IESCO_0003 IESCO A-1A(01) [number]
IESCO_0005 IESCO A-1A(01) [number]
KESC_0002 KE A1-R [number]
KESC_0003 KE A1-R [number]
KESC_0005 KE A1-R [number]
KESC_0006 KE A1-R [number]
LESCO_0001 LESCO A-1A(01) [number]
LESCO_0002 LESCO A-1A(01) [number]
LESCO_0008 LESCO A-1a(01) [number]
level1.csv
```

</details>

<details><summary>🔧 Bash: Commit M5 work</summary>

```
{
  "command": "git add -A && git commit -q -F - <<'EOF'\nM5: generate command and output/level1.csv\n\n- npm run generate: CSV template + bills folder → verified pipeline per bill\n  → output/level1.csv, validated again after writing; writes nothing if a bill fails\n- Extractions cached in .cache/generate/ (image hash, prompt versions, models)\n  for Level 2; disputes, failing checks and flagged fields saved to review.json\n- Readings check: decimal (AMI) readings may give units rounded up or down\n  (false failures on all 3 IESCO test bills; record 004)\n- Test run: 10/10 verified, no Level 1 disputes, two runs identical\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nEOF\ngit log --oneline -1",
  "description": "Commit M5 work"
}
```

</details>

<details><summary>Result</summary>

```
b173a56 M5: generate command and output/level1.csv
```

</details>

### 🤖 Claude

M5 is done and committed (`b173a56`). `output/level1.csv` is generated and valid: 10 rows in template order, one-line JSON per bill, every field present.

**What I built**
- **`npm run generate`** (`source/scripts/generate.ts`): reads the template, finds each bill's image and runs the full checked pipeline on it (two independent reads, arithmetic checks, a targeted re-read when the reads disagree). It writes `output/level1.csv`, then reads the file back and checks it again against the template. If any bill fails, it writes no CSV.
- **Cache** in `source/.cache/generate/`: a bill is only read again when its image, a prompt version or a model changes. `--fresh` forces a new read. Level 2 will reuse these cached extractions.
- **Review log**: lists disagreements, failing checks and low-confidence fields for each bill. It prints at the end of a run and is saved to `review.json`.
- The pure helpers are in `lib/generate.ts`, with tests written first. All 198 tests pass; typecheck and lint are clean.

**Test-bill run**
- All 10 bills passed both reads, and the two reads agreed on every Level 1 field.
- A second run from scratch produced exactly the same Level 1 values.
- **Problem found and fixed:** the check that previous and current readings give the units failed on all 3 IESCO bills. Their meters print decimal readings (6625.57 − 5949.08 = 676.49) but whole units (676). The check now accepts the difference rounded up or down when readings have decimals; whole-number readings must still match exactly. This was a false alarm, so no extracted values changed. I recorded it in decision record 004.
- **Two `null`s to know about:**
  - KESC_0005 readings: this is the time-of-use KE bill, which prints more than one reading, so readings are left empty by design (record 005).
  - LESCO_0008 arrears: both reads agreed it isn't printed.
- **Watch for M6:** on IESCO_0002, a low-resolution photo, the two reads disagree on the 12-month history cells, and a re-read settles them. Level 1 doesn't use the history table, but the Level 2 history questions will.

I didn't hand-check any of the 10 scored bills, as the rules require.

Next is M6 (Level 2): the calculators for Q1–Q12, test-first.
