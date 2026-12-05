# M8 Deployment

Session `33f4c4d9-1e4b-4230-88b5-5af407f85351`, started Sat 2026-12-05 16:17 PKT.

### 🧑 User

start M8

<details><summary>🔧 Bash: Show M8 section of plan and repo layout</summary>

```
{
  "command": "grep -n \"M8\" -A40 PLAN.md | head -120; ls source source/docs source/docs/decisions",
  "description": "Show M8 section of plan and repo layout"
}
```

</details>

<details><summary>Result</summary>

```
23:| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ⬜ |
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
61-- [x] Extraction prompt (`prompts/extract.md`) with every guide rule and all observed layouts (KE, LESCO old/new, IESCO, net-metered)
62-- [x] Extraction call: image preprocessing, strict structured 
… [7824 more characters truncated]
```

</details>

### 🤖 Claude

Publishing makes the whole history public, so I'll audit what's tracked first.

<details><summary>🔧 Bash: Audit branch, remotes, tracked files and tooling</summary>

```
{
  "command": "git branch -a; git remote -v; git log --oneline | wc -l; git ls-files | grep -vE '^source/(app|lib|scripts|prompts)/' | head -80; echo ---; git log --all --name-only --format= | sort -u | grep -iE 'context/|\\.env|\\.pdf|\\.jpe?g|\\.png|\\.docx|avenir|\\.otf|\\.ttf|\\.woff' ; echo ---; which gh vercel; gh auth status 2>&1 | head -5; vercel whoami 2>&1 | tail -2",
  "description": "Audit branch, remotes, tracked files and tooling"
}
```

</details>

<details><summary>Result</summary>

```
* main
      17
.gitignore
CLAUDE.md
PLAN.md
output/level1.csv
output/level2.csv
source/.env.example
source/.gitignore
source/AGENTS.md
source/docs/brand.md
source/docs/decisions/001-architecture.md
source/docs/decisions/002-tech-stack.md
source/docs/decisions/003-model-selection.md
source/docs/decisions/004-verification.md
source/docs/decisions/005-net-metered-and-meter-change-bills.md
source/docs/decisions/006-testing-strategy.md
source/docs/decisions/007-branding.md
source/docs/decisions/008-level1-layout-mapping.md
source/docs/decisions/009-level2-answers.md
source/docs/decisions/010-web-app.md
source/docs/decisions/README.md
source/docs/trajectory/model-comparison/01_known_values_kesc_0008.py
source/docs/trajectory/model-comparison/02_training_bills_agreement.py
source/docs/trajectory/model-comparison/README.md
source/eslint.config.mjs
source/evals/README.md
source/evals/golden/.gitkeep
source/evals/golden/IESCO_0004.json
source/evals/golden/KESC_0004.json
source/evals/golden/KESC_0008.json
source/evals/golden/LESCO_0005.json
source/evals/golden/LESCO_0006.json
source/evals/results/.gitkeep
source/evals/results/2026-12-05-08-52_gpt-6.2-sol_high.json
source/evals/results/2026-12-05-08-54_gpt-6.2-sol_high.json
source/evals/results/2026-12-05-08-54_gpt-6.2-sol_original.json
source/evals/results/2026-12-05-08-55_gpt-6.1-terra_high_cmp.json
source/evals/results/2026-12-05-08-55_gpt-6.2-astra_high_cmp.json
source/evals/results/2026-12-05-08-55_gpt-6.2-sol_high_repeat.json
source/evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify.json
source/evals/results/2026-12-05-09-19_gpt-6.2-sol_high_verify_degraded-harsh.json
source/evals/results/2026-12-05-09-20_gpt-6.2-sol_high_verify_degraded-mild.json
source/evals/results/2026-12-05-09-22_gpt-6.2-sol_high_verify_degraded-mild_reread-original.json
source/next.config.ts
source/package-lock.json
source/package.json
source/public/brand/10pearls-logo-black.svg
source/public/brand/10pearls-logo-white.svg
source/tsconfig.json
source/vitest.config.mts
---
source/.env.example
---
/opt/homebrew/bin/gh
~/.nvm/versions/node/v24.15.0/bin/vercel
github.com
  ✓ Logged in to github.com account ali-kazmi85 (keyring)
  - Active account: true
  - Git operations protocol: https
  - Token: gho_************************************
│                                                                              │
╰──────────────────────────────────────────────────────────────────────────────╯
```

</details>

### 🤖 Claude

No bill images, `.env` or context files ever committed. Now scanning content for identifiers (long digit runs, CNIC patterns, name/address fields), including history.

<details><summary>🔧 Bash: Scan history for identifier-like content</summary>

```
{
  "command": "cat .gitignore source/.gitignore | grep -v '^#' | grep . ; echo ---; git log -p --all | grep -nE '\\b[0-9]{5}-[0-9]{7}-[0-9]\\b|\\b[0-9]{10,}\\b' | grep -vE 'sha512|integrity|\"resolved\"|^[0-9]+:(commit|index) ' | head -30; echo ---; git log -p --all | grep -niE '\"(name|address|consumer|account|reference|ref_no|meter_no|cnic)[a-z_]*\"\\s*:' | head -20; echo; vercel whoami 2>&1 | grep -v '^[│╭╰]' | tail -3",
  "description": "Scan history for identifier-like content"
}
```

</details>

<details><summary>Result</summary>

```
context/
.env
.DS_Store
.cache/
/node_modules
/.pnp
.pnp.*
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/versions
/coverage
/.next/
/out/
/build
.DS_Store
*.pem
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*
.env*
.vercel
*.tsbuildinfo
next-env.d.ts
!.env.example
---
2966:+    const { turn } = scripted([reply("CNIC [cnic]"), reply("CNIC [cnic]")]);
5498:+    expect(checkAnswer("CNIC [cnic] is on file.", g).length).toBeGreaterThan(0);
5499:+    expect(checkAnswer("Account [number] is standard.", g).length).toBeGreaterThan(0);
14114:+    expect(compareValue(3430.24, 3430.2400000001)).toBe(true);
---
17120:+  "name": "utility-bill-decoder",
17126:+      "name": "utility-bill-decoder",
24953:+  "name": "utility-bill-decoder",
25030:+        "name": "next"

  💡 To deploy every commit automatically,
  connect a Git Repository (vercel.link/git (https://vercel.link/git)).
ali-kazmi85
```

</details>

### 🤖 Claude

Digit hits are fake test fixtures. Quick check for names/addresses in docs and goldens:

<details><summary>🔧 Bash: Search tracked files for names and addresses</summary>

```
{
  "command": "git grep -niE '\\b(mr|mrs|ms|s/o|d/o|w/o)\\.? [A-Z]|muhammad|ahmed|khan\\b|street|road\\b|block [0-9a-z]|sector [a-z]-?[0-9]|phase [0-9]|house no|plot no' -- . ':!source/package-lock.json' | head -20; echo ---; ls source/evals/golden; git check-ignore -v source/evals/golden/* 2>/dev/null",
  "description": "Search tracked files for names and addresses"
}
```

</details>

<details><summary>Result</summary>

```
Exit code 1
source/AGENTS.md:7:This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.
source/docs/decisions/005-net-metered-and-meter-change-bills.md:21:| IESCO sample (2025) | Meter table with two meter numbers, old meter "REPLACED", MCO date printed; "BILL CALCULATION" block with Export / Import / Net (kWh) by off-peak and peak, plus "Remaining kWh" carried forward | Off-peak net −1,223, so "UNITS CONSUMED" and "COST OF ELECTRICITY" are **blank**. History units are all positive (surplus carried forward rather than shown as negative). "NET METERING CONNECTION" in the header. |
source/lib/schema.ts:35:  "export_register", // a register or block labelled export / EXP
source/prompts/extract.md:31:- `net_metering_evidence`: every sign that this is a net-metered (solar) connection, with the text you saw: "NET METERING CONNECTION" (`net_metering_text`), KE customer type `NM` (`customer_type_nm`), a "Net Metering Benefit" line (`net_metering_benefit_line`), an export/import-export block or rows (`export_register`), negative units in the history (`negative_history_units`). `[]` if none.
---
IESCO_0004.json
KESC_0004.json
KESC_0008.json
LESCO_0005.json
LESCO_0006.json
```

</details>

<details><summary>🔧 Bash: Read deployment notes and env example</summary>

```
{
  "command": "grep -niE 'vercel|deploy|rate|abuse|cost|maxDuration|public' source/docs/decisions/002-tech-stack.md source/docs/decisions/010-web-app.md | head -30; cat source/.env.example; ls source/.env* ; cat source/package.json | head -25",
  "description": "Read deployment notes and env example"
}
```

</details>

<details><summary>Result</summary>

```
source/docs/decisions/010-web-app.md:8:M7 wraps the pipeline (records 001, 004, 009) in a web page: upload a bill, see the details, ask questions. It must run locally and on Vercel (request body ≤ 4.5 MB, limited function duration, no shared state between requests), and follow the brand guide (record 007).
source/docs/decisions/010-web-app.md:13:2. **One streamed extraction request.** `POST /api/extract` (multipart, `maxDuration = 300`) runs `verifyBill` and streams newline-delimited JSON: progress events (each read finishing, then any targeted re-read with the number of disputed values), then the verified result, or an error. The page shows these as steps with an elapsed-time counter.
source/docs/decisions/010-web-app.md:22:7. **Page order: answer first** (UI review, 2026-12-05). After upload the header shrinks and the results lead with "Pay PKR X by <date>", the late amount, units and this month's charges; then four common questions; then **how the bill adds up** (`lib/web/breakdown.ts`: charges + taxes = this month's charges, plus arrears and a separately billed fuel adjustment = payable, as one violet bar and a written sum; a gap over PKR 1 is shown as a labelled difference, never hidden); then the itemised charges and taxes, history (columns empty for every month hidden; KE's 3-month amounts explained), registers, and dates and readings collapsed (opened automatically when one is flagged). The bill image opens full size so flagged values can be compared with it. On phones the answer comes before the image and question buttons show the full question.
source/docs/decisions/010-web-app.md:23:8. **CSV generation stays a command** (`npm run generate`), noted in the page footer. A button was not added: a full run takes minutes and must not run on Vercel (record 002).
source/docs/decisions/010-web-app.md:27:- The app works the same on Vercel and locally; a reload loses the bill (acceptable: nothing personal is kept).
source/docs/decisions/002-tech-stack.md:8:The app must let a user upload a bill, see the extracted details, ask questions, and generate both CSV files for a folder of bills.
source/docs/decisions/002-tech-stack.md:9:Judges must be able to set it up from the README. A public URL is an optional extra.
source/docs/decisions/002-tech-stack.md:17:| **2. Next.js, all TypeScript** | Polished, mobile-friendly UI; one language and one deployment; free Vercel hosting with deploy on push; good OpenAI SDK and schema support | Fewer image-processing tools th
… [1685 more characters truncated]
```

</details>

<details><summary>🔧 AskUserQuestion</summary>

```
{
  "questions": [
    {
      "question": "I'll create a PUBLIC GitHub repo under ali-kazmi85 and push all of main's history (17 commits; audit found no bill images, .env, context/ files or real identifiers). What should the repo be called?",
      "header": "Repo name",
      "multiSelect": false,
      "options": [
        {
          "label": "utility-bill-decoder (Recommended)",
          "description": "Matches package.json and the app's name."
        },
        {
          "label": "10p-app-challenge-001",
          "description": "Names the challenge instead of the app."
        }
      ]
    },
    {
      "question": "The public Vercel URL will call OpenAI with your key, so anyone with the link spends your credits (~20 s of gpt-6.2-sol + astra per upload). How should the deployed app be protected?",
      "header": "Cost guard",
      "multiSelect": false,
      "options": [
        {
          "label": "Per-IP rate limit (Recommended)",
          "description": "Small in-memory limit on /api/extract and /api/ask (e.g. 10 extractions/hour per IP per instance), plus an OpenAI project spend cap you set yourself. Cheap to build; best-effort since instances don't share memory."
        },
        {
          "label": "Vercel Firewall rate rule",
          "description": "Platform-level rate limit on /api/* via a Vercel WAF rule; no code change, applies across instances. Needs dashboard/CLI setup on your account."
        },
        {
          "label": "No guard, spend cap only",
          "description": "Rely on a spend limit on the OpenAI key. Fastest; a leaked link can drain the cap and break the demo."
        }
      ]
    },
    {
      "question": "How should the OpenAI key get to Vercel?",
      "header": "API key",
      "multiSelect": false,
      "options": [
        {
          "label": "Copy from source/.env (Recommended)",
          "description": "I pipe OPENAI_API_KEY and the 3 model vars from your local .env into `vercel env add` (production) without printing them."
        },
        {
          "label": "Separate key, you add it",
          "description": "You create a dedicated, capped key and add it in the Vercel dashboard or via `! vercel env add`; I set only the model vars."
        }
      ]
    }
  ]
}
```

</details>

### 🧑 User (answer to Claude's question)

The user answered: "I'll create a PUBLIC GitHub repo under ali-kazmi85 and push all of main's history (17 commits; audit found no bill images, .env, context/ files or real identifiers). What should the repo be called?"="utility-bill-decoder (Recommended)", "The public Vercel URL will call OpenAI with your key, so anyone with the link spends your credits (~20 s of gpt-6.2-sol + astra per upload). How should the deployed app be protected?"="Lets add a BYOK feature. If the key is not available in the environment variable, the app asks the user to provide their own OpenAI API key", "How should the OpenAI key get to Vercel?"="It shouldn't. Explained in previous answer.". Read the answers carefully — they may request clarification, changes, or that you not proceed — and follow what they actually say.

<a id="h14"></a>

### 🤖 Claude

BYOK it is: the server key is used when set; otherwise the page asks for the visitor's own key and sends it per request. Let me look at the client wrapper and routes.

<details><summary>🔧 Bash: Inspect OpenAI wrapper, routes and key usage</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat lib/openai.ts; ls app app/api/* lib lib/web; wc -l app/*.tsx app/api/*/route.ts lib/web/*.ts* 2>/dev/null; grep -rn \"getClient\\|createClient\\|new OpenAI\\|OPENAI_API_KEY\\|missing_key\\|missingKey\" --include=*.ts --include=*.tsx app lib scripts | grep -v test",
  "description": "Inspect OpenAI wrapper, routes and key usage"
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
… [3816 more characters truncated]
```

</details>

### 🤖 Claude

Every call goes through `getClient()`, so a per-request key can be scoped with `AsyncLocalStorage` without threading a client through the pipeline. Reading the rest:

<details><summary>🔧 Bash: Read config, routes and error mapping</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat lib/config.ts app/api/extract/route.ts app/api/ask/route.ts lib/web/errors.ts; ls app/components; wc -l app/components/*",
  "description": "Read config, routes and error mapping"
}
```

</details>

<details><summary>🔧 Bash: Read upload helper and page</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat lib/web/upload.ts app/page.tsx; sed -n 1,400p app/components/BillDecoder.tsx 2>/dev/null | head -0; ls app/components",
  "description": "Read upload helper and page"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Upload limits and error shape shared by the browser and the API routes (record 010).
 * No server imports: this file is bundled into the page.
 */

export type PublicErrorKind = "missing_key" | "unreadable" | "not_a_bill" | "too_large" | "unsupported" | "model" | "bad_request" | "unknown";

export interface PublicError {
  kind: PublicErrorKind;
  status: number;
  title: string;
  message: string;
}

export const err = (kind: PublicErrorKind, status: number, title: string, message: string): PublicError => ({ kind, status, title, message });

/** Under Vercel's 4.5 MB request body limit, with room for the multipart envelope. */
export const MAX_UPLOAD_BYTES = 4_000_000;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** The pipeline reads at up to 2,400 px; a little more keeps detail for the zoomed re-read crops. */
export const MAX_LONG_SIDE = 3200;
const REENCODE_ABOVE_BYTES = 3_000_000;

export function uploadProblem(file: { size: number; type: string }): PublicError | null {
  if (!ACCEPTED_TYPES.includes(file.type))
    return err("unsupported", 415, "This file type isn't supported", "Upload a photo or scan of the bill as a JPEG, PNG or WebP image.");
  if (file.size === 0) return err("unreadable", 422, "The file is empty", "Choose the bill image again.");
  if (file.size > MAX_UPLOAD_BYTES)
    return err("too_large", 413, "The image is too large", "Images must be under 4 MB. The app shrinks photos automatically; if this persists, take a smaller photo.");
  return null;
}

/** Whether the browser should shrink or re-encode an image before upload, and to what size. */
export function resizePlan(width: number, height: number, bytes: number): { reencode: boolean; width: number; height: number } {
  const scale = Math.min(1, MAX_LONG_SIDE / Math.max(width, height));
  const reencode = scale < 1 || bytes > REENCODE_ABOVE_BYTES;
  return { reencode, width: Math.round(width * scale), height: Math.round(height * scale) };
}
import { Decoder } from "./components/Decoder";
import { SiteFooter } from "./components/SiteHeader";

export default function Home() {
  return (
    <>
      <Decoder />
      <SiteFooter />
    </>
  );
}
head: illegal line count -- 0
AskPanel.tsx
BillDetails.tsx
client.ts
Decoder.tsx
ErrorPanel.tsx
format.ts
Icon.tsx
Progress.tsx
SiteHeader.tsx
```

</details>

<details><summary>Result</summary>

```
/**
 * Runtime configuration read from environment variables.
 * Every variable read here must be listed in `.env.example`.
 * Model choices are explained in docs/decisions/003-model-selection.md.
 */

export type ModelRole = "extract" | "verify" | "answer";

const MODEL_ENV: Record<ModelRole, { name: string; fallback: string }> = {
  extract: { name: "EXTRACT_MODEL", fallback: "gpt-6.2-sol" },
  verify: { name: "VERIFY_MODEL", fallback: "gpt-6.2-astra" },
  answer: { name: "ANSWER_MODEL", fallback: "gpt-5.4-mini" },
};

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

type Env = Record<string, string | undefined>;

export function getApiKey(env: Env = process.env): string {
  const key = env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new ConfigError(
      "OPENAI_API_KEY is not set. Copy .env.example to .env and add your key.",
    );
  }
  return key;
}

export function getModel(role: ModelRole, env: Env = process.env): string {
  const { name, fallback } = MODEL_ENV[role];
  return env[name]?.trim() || fallback;
}
/**
 * POST /api/extract — multipart form with one `bill` image (record 010).
 *
 * Streams newline-delimited JSON so the page can show real progress while the
 * bill is read twice and checked:
 *   {"type":"progress","stage":"read_done","which":"first"|"second"}
 *   {"type":"progress","stage":"recheck","count":N}   disputed values being re-read
 *   {"type":"verified","view":BillView}               the checked result
 *   {"type":"error","error":PublicError}  if the bill can't be read
 * Problems found before streaming starts (no key, bad file) return JSON with an HTTP error status.
 * Bill content is never logged.
 */
import { getApiKey } from "@/lib/config";
import { providerFromFileName } from "@/lib/extract";
import { prepareImage } from "@/lib/image";
import { ModelError } from "@/lib/openai";
import { verifyBill } from "@/lib/verify";
import { NOT_A_BILL, publicError, uploadProblem, type PublicError } from "@/lib/web/errors";
import { looksLikeBill, viewFromVerified } from "@/lib/web/view";

// Two reads in parallel plus possible re-reads: typically 20–40 s, longer on a slow API.
export const maxDuration = 300;

const fail = (e: PublicError) => Response.json({ error: e }, { status: e.status });

export async function POST(request: Request) {
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("bill");
  } catch
… [6165 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Read client fetch code, Decoder and error panel</summary>

```
{
  "command": "cat app/components/client.ts app/components/Decoder.tsx app/components/ErrorPanel.tsx; grep -n \"makePhraser\\|makeModelTurn\" -A6 lib/level2/answer.ts lib/chat/ask.ts | head -40; cat lib/openai.test.ts | head -40",
  "description": "Read client fetch code, Decoder and error panel"
}
```

</details>

<details><summary>Result</summary>

```
/**
 * Browser-side helpers: shrink large photos before upload (record 002: Vercel's
 * 4.5 MB request limit) and read the streamed extraction events.
 */
import type { BillView } from "@/lib/web/view";
import { ACCEPTED_TYPES, err, MAX_UPLOAD_BYTES, resizePlan, uploadProblem, type PublicError } from "@/lib/web/upload";

export class ClientError extends Error {
  constructor(public readonly error: PublicError) {
    super(error.message);
  }
}

const UNSUPPORTED = err("unsupported", 415, "This file type isn't supported", "Upload a photo or scan of the bill as a JPEG, PNG or WebP image.");

export interface PreparedUpload {
  blob: Blob;
  name: string;
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new ClientError(UNSUPPORTED))), "image/jpeg", quality),
  );
}

/** Decode the image (honouring EXIF rotation); resize or re-encode to JPEG only when needed. */
export async function prepareUpload(file: File): Promise<PreparedUpload> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ClientError(UNSUPPORTED);
  }
  const plan = resizePlan(bitmap.width, bitmap.height, file.size);
  if (!plan.reencode && ACCEPTED_TYPES.includes(file.type)) {
    bitmap.close();
    return { blob: file, name: file.name };
  }
  const canvas = document.createElement("canvas");
  canvas.width = plan.width;
  canvas.height = plan.height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, plan.width, plan.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, plan.width, plan.height);
  bitmap.close();
  let blob = await toBlob(canvas, 0.92);
  if (blob.size > MAX_UPLOAD_BYTES) blob = await toBlob(canvas, 0.8);
  const name = `${file.name.replace(/\.[^.]+$/, "") || "bill"}.jpg`;
  const problem = uploadProblem({ size: blob.size, type: "image/jpeg" });
  if (problem) throw new ClientError(problem);
  return { blob, name };
}

export type ExtractEvent =
  | { type: "progress"; stage: "read_done"; which: "first" | "second" }
  | { type: "progress"; stage: "recheck"; count: number }
  | { type: "verified"; view: BillView }
  | { type: "error"; error: PublicError };

const GENERIC = err("unknown", 500, "Something went wrong", "Please try again. If it keeps happening, reload the page.");
const TIMED_OUT = err("model", 
… [13261 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Find input styles and AskPanel error handling</summary>

```
{
  "command": "grep -nE '^\\s*\\.(ask-|input|field|text-input|caption|error-panel|key)[a-z-]*|input\\[|textarea' app/globals.css | head -30; grep -n \"ClientError\\|error\" app/components/AskPanel.tsx | head -20; grep -n \"export function SiteFooter\" -A20 app/components/SiteHeader.tsx",
  "description": "Find input styles and AskPanel error handling"
}
```

</details>

<details><summary>Result</summary>

```
95:.caption { font-size: 13px; color: var(--g500); }
96:.keyword { color: var(--violet); }
97:.keyword-gradient {
321:.ask-form { display: flex; gap: 8px; }
322:.input {
326:.input::placeholder { color: var(--g500); }
327:.input:disabled { background: var(--g200); }
335:.error-panel { display: flex; gap: 14px; align-items: flex-start; background: var(--danger-bg); border: 1px solid var(--danger); border-radius: var(--radius-panel); padding: 16px 20px; margin: 16px 0; }
7:import { ask, ClientError, type AskResult } from "./client";
33:  error?: PublicError;
49:  const pending = entries.some((e) => !e.result && !e.error);
59:      update({ error: e instanceof ClientError ? e.error : { kind: "unknown", status: 500, title: "Something went wrong", message: "Please try again." } });
171:            ) : e.error ? (
172:              <ErrorPanel error={e.error} />
22:export function SiteFooter() {
23-  return (
24-    <footer className="container site-footer caption">
25-      <p>Built for the 10P App Challenge.</p>
26-      <p>
27-        The challenge CSV files aren&apos;t made here: run <code>npm run generate</code> from the <code>source</code> folder (see the README).
28-      </p>
29-    </footer>
30-  );
31-}
```

</details>

<details><summary>🔧 Bash: Read form and panel CSS</summary>

```
{
  "command": "sed -n 300,360p app/globals.css; grep -n \"panel\\b\\|\\.panel\\|\\.card\" app/globals.css | head",
  "description": "Read form and panel CSS"
}
```

</details>

<details><summary>Result</summary>

```
.table th { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: var(--g500); text-align: left; padding: 8px 8px 8px 0; border-bottom: 1px solid var(--divider); }
.table td { padding: 10px 8px 10px 0; border-bottom: 1px solid var(--divider); color: var(--ink); vertical-align: top; }
.table .num { text-align: right; white-space: nowrap; padding-right: 0; padding-left: 12px; }
.table tfoot td { font-weight: 700; border-bottom: none; border-top: 1px solid var(--ink); }
.table tbody tr:last-child td { border-bottom: none; }
.history tr.current td { background: var(--violet-50); }
.bar-col { width: 30%; padding-left: 12px; }
.bar { display: block; height: 8px; border-radius: 4px; background: var(--violet-300); margin-top: 7px; }
@media (max-width: 520px) { .bar-col { display: none; } .table { font-size: 14px; } }

/* Ask */
.ask { display: grid; gap: 16px; max-width: 880px; }
.ask p { margin: 0; }
.quick { display: flex; flex-wrap: wrap; gap: 8px; }
.quick-btn {
  font: inherit; font-size: 14px; font-weight: 600; color: var(--midnight);
  background: var(--white); border: 1px solid var(--card-border); border-radius: 999px;
  padding: 6px 14px; cursor: pointer;
}
.quick-btn:hover:not(:disabled) { background: var(--violet-50); border-color: var(--violet-200); }
.quick-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.ask-form { display: flex; gap: 8px; }
.input {
  flex: 1; min-width: 0; font: inherit; font-size: 16px; color: var(--ink);
  background: var(--white); border: 1px solid var(--card-border); border-radius: var(--radius-button); padding: 10px 14px;
}
.input::placeholder { color: var(--g500); }
.input:disabled { background: var(--g200); }
.thread { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 0; }
.qa { padding: 20px 0; border-top: 1px solid var(--divider); display: grid; gap: 8px; }
.qa-q { font-weight: 700; color: var(--ink); }
.qa-a { color: var(--g600); }
.qa-a.pending { color: var(--g500); font-style: italic; }

/* Errors */
.error-panel { display: flex; gap: 14px; align-items: flex-start; background: var(--danger-bg); border: 1px solid var(--danger); border-radius: var(--radius-panel); padding: 16px 20px; margin: 16px 0; }
.error-title { font-weight: 700; color: var(--danger); margin: 0 0 4px; }
.error-message { color: var(--ink); margin: 0 0 12px; }
.error-message:last-child { margin-bottom: 0; }


/* ------------------------------------------------------------------------- */
/* UI 
… [2279 more characters truncated]
```

</details>

### 🤖 Claude

Tests first for the key resolution, the scoped client, and the BYOK error wording:

<details><summary>🔧 Write: ~/code/app-challenge-01/source/lib/web/byok.test.ts</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/lib/web/byok.test.ts",
  "content": "import { AuthenticationError, NotFoundError } from \"openai\";\nimport { describe, expect, it } from \"vitest\";\nimport { getClient, ModelError, toModelError, withApiKey } from \"../openai\";\nimport { byokError, KEY_HEADER, looksLikeKey, resolveKey } from \"./byok\";\n\nconst KEY = \"sk-proj-\" + \"a\".repeat(40);\nconst req = (key?: string) => new Request(\"http://x/api\", { method: \"POST\", headers: key === undefined ? {} : { [KEY_HEADER]: key } });\n\ndescribe(\"looksLikeKey\", () => {\n  it(\"accepts OpenAI-style keys and rejects junk\", () => {\n    expect(looksLikeKey(KEY)).toBe(true);\n    expect(looksLikeKey(\"sk-\" + \"b\".repeat(30))).toBe(true);\n    expect(looksLikeKey(\"\")).toBe(false);\n    expect(looksLikeKey(\"hello\")).toBe(false);\n    expect(looksLikeKey(\"sk-short\")).toBe(false);\n    expect(looksLikeKey(\"sk-has space \" + \"c\".repeat(30))).toBe(false);\n    expect(looksLikeKey(\"sk-\" + \"d\".repeat(400))).toBe(false);\n  });\n});\n\ndescribe(\"resolveKey\", () => {\n  it(\"uses the server key when one is set, ignoring the header\", () => {\n    expect(resolveKey(req(KEY), { OPENAI_API_KEY: \"sk-server\" })).toEqual({ source: \"server\" });\n  });\n\n  it(\"uses the visitor's key when the server has none\", () => {\n    expect(resolveKey(req(KEY), {})).toEqual({ source: \"visitor\", key: KEY });\n    expect(resolveKey(req(`  ${KEY} `), { OPENAI_API_KEY: \" \" })).toEqual({ source: \"visitor\", key: KEY });\n  });\n\n  it(\"returns a missing-key error when neither is available\", () => {\n    const r = resolveKey(req(), {});\n    expect(\"error\" in r && r.error.kind).toBe(\"missing_key\");\n    expect(\"error\" in r && r.error.status).toBe(401);\n  });\n\n  it(\"rejects a malformed visitor key before any model call\", () => {\n    const r = resolveKey(req(\"not-a-key\"), {});\n    expect(\"error\" in r && r.error.kind).toBe(\"key_rejected\");\n  });\n});\n\ndescribe(\"byokError\", () => {\n  it(\"words a rejected key as the visitor's key, not the server env var\", () => {\n    const e = byokError(toModelError(new AuthenticationError(401, undefined, \"bad\", new Headers()), \"m1\"));\n    expect(e?.kind).toBe(\"key_rejected\");\n    expect(e?.message).not.toMatch(/OPENAI_API_KEY|\\.env/);\n  });\n\n  it(\"names the model the visitor's key can't use\", () => {\n    const e = byokError(toModelError(new NotFoundError(404, undefined, \"no\", new Headers()), \"gpt-x\"));\n    expect(e?.kind).toBe(\"model\");\n    expect(e?.message).toContain(\"gpt-x\");\n    expect(e?.message).not.toMatch(/env/);\n  });\n\n  it(\"leaves other errors to the normal mapping\", () => {\n    expect(byokError(new ModelError(\"timeout\", \"slow\"))).toBeNull();\n    expect(byokError(new Error(\"x\"))).toBeNull();\n  });\n});\n\ndescribe(\"withApiKey\", () => {\n  it(\"gives getClient the scoped key inside, and a fresh client per scope\", async () => {\n    const a = await withApiKey(\"sk-one\" + \"x\".repeat(30), async () => getClient());\n    const b = await withApiKey(\"sk-two\" + \"x\".repeat(30), async () => getClient());\n    expect(a.apiKey).toBe(\"sk-one\" + \"x\".repeat(30));\n    expect(b.apiKey).toBe(\"sk-two\" + \"x\".repeat(30));\n  });\n\n  it(\"reuses one client within a scope\", async () => {\n    await withApiKey(KEY, async () => {\n      expect(getClient()).toBe(getClient());\n    });\n  });\n\n  it(\"keeps the key across awaits inside the scope\", async () => {\n    const key = await withApiKey(KEY, async () => {\n      await new Promise((r) => setTimeout(r, 5));\n      return getClient().apiKey;\n    });\n    expect(key).toBe(KEY);\n  });\n});\n"
}
```

</details>

<details><summary>🔧 Bash: Run new BYOK tests (expect failure)</summary>

```
{
  "command": "npx vitest run lib/web/byok.test.ts 2>&1 | tail -8",
  "description": "Run new BYOK tests (expect failure)"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/lib/web/byok.test.ts (file state is current in your context — no need to Read it back)
```

</details>

<details><summary>Result</summary>

```
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  16:23:34
   Duration  353ms (worker 97%, environment 3%)
```

</details>

### 🤖 Claude

Failing as expected (the other diagnostics are a stale language server; those modules exist). Now the implementation:

<details><summary>🔧 Bash: Implement scoped key, BYOK helpers; run tests</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/openai.ts'\ns=open(p).read()\ns=s.replace('''import OpenAI, {''','''import { AsyncLocalStorage } from \"node:async_hooks\";\nimport OpenAI, {''',1)\ns=s.replace('''let cached: OpenAI | undefined;\n\nexport function getClient(): OpenAI {\n  if (!cached) {''','''let cached: OpenAI | undefined;\n\n/**\n * A visitor's own key for one request (bring-your-own-key, record 010 §9).\n * Scoped with AsyncLocalStorage so the pipeline's `getClient()` calls pick it up\n * without threading a client through; never cached beyond the scope, never logged.\n */\nconst scoped = new AsyncLocalStorage<{ apiKey: string; client?: OpenAI }>();\n\nexport function withApiKey<T>(apiKey: string, fn: () => Promise<T>): Promise<T> {\n  return scoped.run({ apiKey }, fn);\n}\n\nexport function getClient(): OpenAI {\n  const scope = scoped.getStore();\n  if (scope) {\n    scope.client ??= new OpenAI({ apiKey: scope.apiKey, maxRetries: DEFAULT_MAX_RETRIES, timeout: DEFAULT_TIMEOUT_MS });\n    return scope.client;\n  }\n  if (!cached) {''',1)\nopen(p,'w').write(s)\np='lib/web/upload.ts'\ns=open(p).read()\ns=s.replace('\"missing_key\" | \"unreadable\"','\"missing_key\" | \"key_rejected\" | \"unreadable\"')\nopen(p,'w').write(s)\nEOF\ncat > lib/web/byok.ts <<'EOF'\n/**\n * Bring your own key (record 010 §9). When the server has no OPENAI_API_KEY (the\n * public deployment), each request carries the visitor's key in a header; it is used\n * for that request only and never stored or logged. A server key, when set, wins.\n */\nimport { ModelError } from \"../openai\";\nimport { err, type PublicError } from \"./upload\";\n\nexport { KEY_HEADER } from \"./upload\";\nimport { KEY_HEADER } from \"./upload\";\n\ntype Env = Record<string, string | undefined>;\n\nexport type KeyResolution = { source: \"server\" } | { source: \"visitor\"; key: string } | { error: PublicError };\n\nexport const NEEDS_KEY = err(\"missing_key\", 401, \"Add your OpenAI API key\", \"This copy of the app has no key of its own. Enter your OpenAI API key above to read a bill.\");\nconst MALFORMED = err(\"key_rejected\", 401, \"That doesn't look like an OpenAI API key\", \"Keys start with \\\"sk-\\\". Copy the whole key from the OpenAI dashboard and try again.\");\n\nexport function looksLikeKey(key: string): boolean {\n  return /^sk-[A-Za-z0-9_-]{20,300}$/.test(key);\n}\n\nexport function serverHasKey(env: Env = process.env): boolean {\n  return Boolean(env.OPENAI_API_KEY?.trim());\n}\n\nexport function resolveKey(request: Request, env: Env = process.env): KeyResolution {\n  if (serverHasKey(env)) return { source: \"server\" };\n  const key = request.headers.get(KEY_HEADER)?.trim();\n  if (!key) return { error: NEEDS_KEY };\n  if (!looksLikeKey(key)) return { error: MALFORMED };\n  return { source: \"visitor\", key };\n}\n\n/** Errors caused by the visitor's key, worded for them (the normal mapping talks about server env vars). */\nexport function byokError(e: unknown): PublicError | null {\n  if (!(e instanceof ModelError)) return null;\n  if (e.kind === \"auth\")\n    return err(\"key_rejected\", 401, \"Your OpenAI API key was rejected\", \"Check the key is complete and still active in the OpenAI dashboard, then enter it again.\");\n  if (e.kind === \"model_not_found\")\n    return err(\"model\", 403, \"Your key can't use the model this app needs\", `Your OpenAI project doesn't have access to ${e.model ?? \"the required model\"}. Enable it for the key's project, or use another key.`);\n  return null;\n}\nEOF\ncat >> lib/web/upload.ts <<'EOF'\n\n/** Request header carrying the visitor's own OpenAI key when the server has none (record 010 §9). */\nexport const KEY_HEADER = \"x-openai-key\";\nEOF\nnpx vitest run lib/web/byok.test.ts 2>&1 | tail -6",
  "description": "Implement scoped key, BYOK helpers; run tests"
}
```

</details>

<details><summary>Result</summary>

```
Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  16:23:49
   Duration  374ms (import 73%, transform 19%, tests 7%, worker 2%)
```

</details>

### 🤖 Claude

Passing. Now wiring the routes and a status endpoint:

<details><summary>🔧 Bash: Wire BYOK into extract, ask and status routes</summary>

```
{
  "command": "python3 - <<'EOF'\nimport re\np='lib/web/byok.ts'\ns=open(p).read()\ns=s.replace('''import { err, type PublicError } from \"./upload\";\n\nexport { KEY_HEADER } from \"./upload\";\nimport { KEY_HEADER } from \"./upload\";\n''','''import { err, KEY_HEADER, type PublicError } from \"./upload\";\n\nexport { KEY_HEADER };\n''')\ns+='''\n/** Run `fn` with the resolved key: the server's own, or the visitor's scoped to this call. */\nexport function runWithKey<T>(resolved: { source: \"server\" } | { source: \"visitor\"; key: string }, fn: () => Promise<T>): Promise<T> {\n  return resolved.source === \"visitor\" ? withApiKey(resolved.key, fn) : fn();\n}\n\n/** The visitor-facing error for `e`: BYOK wording when their key caused it, else the normal mapping. */\nexport function requestError(e: unknown, source: \"server\" | \"visitor\"): PublicError {\n  return (source === \"visitor\" && byokError(e)) || publicError(e);\n}\n'''\ns=s.replace('import { ModelError } from \"../openai\";','import { ModelError, withApiKey } from \"../openai\";\\nimport { publicError } from \"./errors\";')\nopen(p,'w').write(s)\n\np='app/api/extract/route.ts'\ns=open(p).read()\ns=s.replace('''import { getApiKey } from \"@/lib/config\";\n''','')\ns=s.replace('''import { ModelError } from \"@/lib/openai\";\n''','')\ns=s.replace('''import { NOT_A_BILL, publicError, uploadProblem, type PublicError } from \"@/lib/web/errors\";''','''import { requestError, resolveKey, runWithKey } from \"@/lib/web/byok\";\nimport { NOT_A_BILL, publicError, uploadProblem, type PublicError } from \"@/lib/web/errors\";''')\ns=s.replace(''' * Problems found before streaming starts (no key, bad file) return JSON with an HTTP error status.''',''' * Problems found before streaming starts (no key, bad file) return JSON with an HTTP error status.\n * Without a server key, the visitor's own key comes in the `x-openai-key` header (lib/web/byok.ts).''')\ns=s.replace('''export async function POST(request: Request) {\n  let file''','''export async function POST(request: Request) {\n  const resolved = resolveKey(request);\n  if (\"error\" in resolved) return fail(resolved.error);\n\n  let file''')\ns=s.replace('''  try {\n    getApiKey();\n  } catch {\n    return fail(publicError(new ModelError(\"missing_key\", \"OPENAI_API_KEY is not set.\")));\n  }\n\n''','')\ns=s.replace('''        const result = await verifyBill(image, {\n          providerHint: providerFromFileName(file.name),\n          onProgress: (p) => send({ type: \"progress\", ...p }),\n        });''','''        const result = await runWithKey(resolved, () =>\n          verifyBill(image, {\n            providerHint: providerFromFileName(file.name),\n            onProgress: (p) => send({ type: \"progress\", ...p }),\n          }),\n        );''')\ns=s.replace('''        send({ type: \"error\", error: publicError(err) });''','''        send({ type: \"error\", error: requestError(err, resolved.source) });''')\nopen(p,'w').write(s)\n\np='app/api/ask/route.ts'\ns=open(p).read()\ns=s.replace('''import { publicError, type PublicError } from \"@/lib/web/errors\";''','''import { requestError, resolveKey, runWithKey } from \"@/lib/web/byok\";\nimport { type PublicError } from \"@/lib/web/errors\";''')\ns=s.replace('''export async function POST(request: Request) {\n  let body''','''export async function POST(request: Request) {\n  const resolved = resolveKey(request);\n  if (\"error\" in resolved) return fail(resolved.error);\n\n  let body''')\ns=s.replace('''      const a = await answerQuestion(body.bill, id, makePhraser());''','''      const a = await runWithKey(resolved, () => answerQuestion(body.bill, id, makePhraser()));''')\ns=s.replace('''    const a = await askAboutBill(body.bill, body.question!, makeModelTurn());''','''    const a = await runWithKey(resolved, () => askAboutBill(body.bill, body.question!, makeModelTurn()));''')\ns=s.replace('''    return fail(publicError(err));''','''    return fail(requestError(err, resolve
… [658 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
app/api/extract/route.ts:18:import { NOT_A_BILL, publicError, uploadProblem, type PublicError } from "@/lib/web/errors";
app/api/extract/route.ts:46:    return fail(publicError(err));
app/api/ask/route.ts:11:import { askAboutBill, makeModelTurn, matchStandardQuestion } from "@/lib/chat/ask";
app/api/ask/route.ts:12:import { answerQuestion, makePhraser } from "@/lib/level2/answer";
app/api/ask/route.ts:45:      const a = await runWithKey(resolved, () => answerQuestion(body.bill, id, makePhraser()));
app/api/ask/route.ts:54:    const a = await runWithKey(resolved, () => askAboutBill(body.bill, body.question!, makeModelTurn()));
```

</details>

### 🤖 Claude

Now the browser side: a key store in `client.ts`, the header on both fetches, and a key panel.

<details><summary>🔧 Bash: Add key store and header to client fetches</summary>

```
{
  "command": "python3 - <<'EOF'\np='app/components/client.ts'\ns=open(p).read()\ns=s.replace('''import { ACCEPTED_TYPES, err, MAX_UPLOAD_BYTES, resizePlan, uploadProblem, type PublicError } from \"@/lib/web/upload\";''','''import { ACCEPTED_TYPES, err, KEY_HEADER, MAX_UPLOAD_BYTES, resizePlan, uploadProblem, type PublicError } from \"@/lib/web/upload\";''')\ns=s.replace('''export interface PreparedUpload {''','''/*\n * The visitor's own OpenAI key (record 010 §9), only when the server has none.\n * Kept in sessionStorage (gone when the tab closes) and sent only to this app's API.\n */\nconst KEY_STORE = \"openai-key\";\n\nexport function getUserKey(): string | null {\n  try {\n    return sessionStorage.getItem(KEY_STORE);\n  } catch {\n    return null;\n  }\n}\n\nexport function setUserKey(key: string | null) {\n  try {\n    if (key) sessionStorage.setItem(KEY_STORE, key);\n    else sessionStorage.removeItem(KEY_STORE);\n  } catch {\n    /* storage blocked: the key simply isn't remembered */\n  }\n}\n\nfunction keyHeaders(): Record<string, string> {\n  const key = getUserKey();\n  return key ? { [KEY_HEADER]: key } : {};\n}\n\n/** Whether this deployment needs the visitor's key. Assumes not if the check fails (errors will say otherwise). */\nexport async function fetchNeedsKey(): Promise<boolean> {\n  try {\n    const res = await fetch(\"/api/status\", { cache: \"no-store\" });\n    return Boolean((await res.json()).needsKey);\n  } catch {\n    return false;\n  }\n}\n\nexport interface PreparedUpload {''')\ns=s.replace('''fetch(\"/api/extract\", { method: \"POST\", body: form, signal })''','''fetch(\"/api/extract\", { method: \"POST\", body: form, headers: keyHeaders(), signal })''')\ns=s.replace('''headers: { \"content-type\": \"application/json\" }, body''','''headers: { \"content-type\": \"application/json\", ...keyHeaders() }, body''')\nopen(p,'w').write(s)\nEOF\ngrep -n \"keyHeaders()\" app/components/client.ts",
  "description": "Add key store and header to client fetches"
}
```

</details>

<details><summary>Result</summary>

```
39:function keyHeaders(): Record<string, string> {
116:    res = await fetch("/api/extract", { method: "POST", body: form, headers: keyHeaders(), signal });
154:    res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json", ...keyHeaders() }, body: JSON.stringify(body) });
```

</details>

<details><summary>🔧 Bash: Check icon names and button/panel styles</summary>

```
{
  "command": "grep -n \"name\" app/components/Icon.tsx | head -8; grep -n \"^\\.btn\\|^\\.eyebrow\\|^\\.section-heading\\|^\\.panel\" -A3 app/globals.css | head -30; grep -n \"key\\|Key\" ../source/docs/brand.md | head",
  "description": "Check icon names and button/panel styles"
}
```

</details>

<details><summary>Result</summary>

```
22:export function Icon({ name, size = 24, accent, label }: { name: IconName; size?: number; accent?: string; label?: string }) {
38:      dangerouslySetInnerHTML={{ __html: GLYPHS[name] }}
81:.section-heading { font-size: 28px; }
82-.sub-heading { font-size: 20px; }
83-.stat-number { font-size: 32px; font-weight: 700; color: var(--ink); font-variant-numeric: tabular-nums; white-space: nowrap; }
84-.lead { font-size: 18px; color: var(--g600); }
--
86:.eyebrow {
87-  display: block;
88-  font-size: 12px;
89-  font-weight: 700;
--
117:.panel {
118-  background: var(--white);
119-  border: 1px solid var(--card-border);
120-  border-radius: var(--radius-panel);
--
125:.btn {
126-  display: inline-flex;
127-  align-items: center;
128-  gap: 8px;
--
137:.btn-primary { background: var(--violet); color: var(--white); }
138:.btn-primary:hover { background: var(--violet-350); }
139:.btn-secondary { background: var(--white); color: var(--ink); border-color: var(--card-border); }
140:.btn:disabled { opacity: 0.5; cursor: not-allowed; }
141-
142-.chip {
143-  display: inline-block;
--
238:.section-heading { margin-bottom: 16px; }
239-.section-title { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 16px; }
14:| `--violet` | `#6366F1` | The accent: keyword in a heading, primary button, focus ring, icon accent, chart bars |
19:| `--highlight` | `#D8D9FB` | Highlight bar behind a key phrase (rare) |
37:| `--danger` / `--danger-bg` | `#B42318` / `#FEF3F2` | Errors: unreadable image, missing API key, model failure |
44:- The mesh and the keyword gradient are the only gradients. No gradients on buttons, cards or body.
59:| Hero heading | 40 px / 700 (mobile 32) | Upload screen only; one violet keyword |
60:| Page / section heading | 28 px / 700 (mobile 24) | One violet keyword at most |
87:On the mesh: white text, `--violet-200`/`--violet-350` for the keyword, **white logo**.
104:### 3.3 Violet keyword
147:| One highlight moment per slide | One violet keyword and one primary (violet) button per view |
157:- **Focus:** 2 px `--violet` outline with a 2 px offset. Keep keyboard navigation and WCAG AA contrast (`--g400` is for captions on white only, never body text).
```

</details>

<details><summary>🔧 Write: ~/code/app-challenge-01/source/app/components/KeyPanel.tsx</summary>

```
{
  "file_path": "~/code/app-challenge-01/source/app/components/KeyPanel.tsx",
  "content": "\"use client\";\n\nimport { useState } from \"react\";\nimport { looksLikeKey } from \"@/lib/web/keyformat\";\n\n/**\n * Bring your own key (record 010 §9): shown only when the server has no OPENAI_API_KEY.\n * The key stays in this tab (sessionStorage) and goes only to this app's API with each request.\n */\nexport function KeyPanel({ current, onChange }: { current: string | null; onChange: (key: string | null) => void }) {\n  const [draft, setDraft] = useState(\"\");\n  const [problem, setProblem] = useState<string | null>(null);\n\n  if (current) {\n    return (\n      <div className=\"key-panel key-set\">\n        <p>\n          Using your OpenAI key ending <code>…{current.slice(-4)}</code>.\n        </p>\n        <button type=\"button\" className=\"link-btn\" onClick={() => onChange(null)}>\n          Remove key\n        </button>\n      </div>\n    );\n  }\n\n  return (\n    <form\n      className=\"key-panel\"\n      onSubmit={(e) => {\n        e.preventDefault();\n        const key = draft.trim();\n        if (!looksLikeKey(key)) {\n          setProblem(\"That doesn't look like an OpenAI API key. Keys start with \\\"sk-\\\".\");\n          return;\n        }\n        setProblem(null);\n        setDraft(\"\");\n        onChange(key);\n      }}\n    >\n      <label htmlFor=\"openai-key\" className=\"key-label\">\n        Your OpenAI API key\n      </label>\n      <p className=\"caption\">\n        This copy of the app has no key of its own, so reading a bill uses yours. It stays in this browser tab, is sent only with your requests to\n        this app, and is never saved or logged on the server.\n      </p>\n      <div className=\"ask-form\">\n        <input\n          id=\"openai-key\"\n          className=\"input\"\n          type=\"password\"\n          autoComplete=\"off\"\n          spellCheck={false}\n          placeholder=\"sk-…\"\n          value={draft}\n          onChange={(e) => setDraft(e.target.value)}\n          aria-invalid={problem ? true : undefined}\n          aria-describedby={problem ? \"openai-key-problem\" : undefined}\n        />\n        <button type=\"submit\" className=\"btn btn-secondary\" disabled={!draft.trim()}>\n          Use this key\n        </button>\n      </div>\n      {problem && (\n        <p id=\"openai-key-problem\" className=\"key-problem\" role=\"alert\">\n          {problem}\n        </p>\n      )}\n    </form>\n  );\n}\n"
}
```

</details>

<details><summary>Result</summary>

```
File created successfully at: ~/code/app-challenge-01/source/app/components/KeyPanel.tsx (file state is current in your context — no need to Read it back)
```

</details>

### 🤖 Claude

`byok.ts` imports the OpenAI SDK, so the key format check moves to the browser-safe `upload.ts`:

<details><summary>🔧 Bash: Move key check, wire KeyPanel into Decoder, add CSS</summary>

```
{
  "command": "python3 - <<'EOF'\np='lib/web/byok.ts'\ns=open(p).read()\ns=s.replace('''export function looksLikeKey(key: string): boolean {\n  return /^sk-[A-Za-z0-9_-]{20,300}$/.test(key);\n}\n\n''','')\ns=s.replace('''import { err, KEY_HEADER, type PublicError } from \"./upload\";\n\nexport { KEY_HEADER };''','''import { err, KEY_HEADER, looksLikeKey, type PublicError } from \"./upload\";\n\nexport { KEY_HEADER, looksLikeKey };''')\nopen(p,'w').write(s)\np='lib/web/upload.ts'\ns=open(p).read()\ns+='''\n/** Shape check only (the API decides validity): \"sk-\" then 20–300 key characters. */\nexport function looksLikeKey(key: string): boolean {\n  return /^sk-[A-Za-z0-9_-]{20,300}$/.test(key);\n}\n'''\nopen(p,'w').write(s)\np='app/components/KeyPanel.tsx'\ns=open(p).read()\ns=s.replace('\"@/lib/web/keyformat\"','\"@/lib/web/upload\"')\nopen(p,'w').write(s)\n\n# Decoder wiring\np='app/components/Decoder.tsx'\ns=open(p).read()\ns=s.replace('''import { ClientError, prepareUpload, readBill, type PreparedUpload } from \"./client\";''','''import { ClientError, fetchNeedsKey, getUserKey, prepareUpload, readBill, setUserKey, type PreparedUpload } from \"./client\";''')\ns=s.replace('''import { Icon } from \"./Icon\";''','''import { Icon } from \"./Icon\";\nimport { KeyPanel } from \"./KeyPanel\";''')\ns=s.replace('''  const questions = useQuestions(view?.bill ?? null);\n''','''  const questions = useQuestions(view?.bill ?? null);\n  // Bring your own key (record 010 §9): null until /api/status answers.\n  const [needsKey, setNeedsKey] = useState<boolean | null>(null);\n  const [userKey, setKeyState] = useState<string | null>(null);\n  const locked = needsKey === true && !userKey;\n\n  useEffect(() => {\n    setKeyState(getUserKey());\n    void fetchNeedsKey().then(setNeedsKey);\n  }, []);\n\n  function changeKey(key: string | null) {\n    setUserKey(key);\n    setKeyState(key);\n    if (key && (error?.kind === \"missing_key\" || error?.kind === \"key_rejected\")) setError(null);\n  }\n\n  /** A key problem from the server: forget the stored key so the panel asks again. */\n  function noteKeyProblem(e: PublicError) {\n    if (e.kind === \"missing_key\" || e.kind === \"key_rejected\") {\n      setNeedsKey(true);\n      setUserKey(null);\n      setKeyState(null);\n    }\n  }\n''')\ns=s.replace('''          } else if (e.type === \"error\") {\n            setView(null);\n            setError(e.error);''','''          } else if (e.type === \"error\") {\n            setView(null);\n            noteKeyProblem(e.error);\n            setError(e.error);''')\ns=s.replace('''      if (ctrl.signal.aborted) return;\n      setView(null);\n      setError(e instanceof ClientError ? e.error : GENERIC);''','''      if (ctrl.signal.aborted) return;\n      setView(null);\n      const pe = e instanceof ClientError ? e.error : GENERIC;\n      noteKeyProblem(pe);\n      setError(pe);''')\ns=s.replace('''  async function choose(file: File | undefined) {\n    if (!file) return;''','''  async function choose(file: File | undefined) {\n    if (!file || locked) return;''')\ns=s.replace('''              Upload your bill\n            </h2>\n            <div\n              className={`dropzone${dragging ? \" dragging\" : \"\"}`}''','''              Upload your bill\n            </h2>\n            {needsKey && <KeyPanel current={userKey} onChange={changeKey} />}\n            <div\n              className={`dropzone${dragging ? \" dragging\" : \"\"}${locked ? \" locked\" : \"\"}`}\n              aria-disabled={locked || undefined}''')\ns=s.replace('''              onDragOver={(e) => {\n                e.preventDefault();\n                setDragging(true);''','''              onDragOver={(e) => {\n                e.preventDefault();\n                if (!locked) setDragging(true);''')\ns=s.replace('''              <button type=\"button\" className=\"btn btn-primary\" onClick={() => input.current?.click()}>\n                Choose a bill image''','''              <butt
… [1939 more characters truncated]
```

</details>

<details><summary>Result</summary>

```
12:import { KeyPanel } from "./KeyPanel";
53:  const locked = needsKey === true && !userKey;
67:  function noteKeyProblem(e: PublicError) {
100:            noteKeyProblem(e.error);
110:      noteKeyProblem(pe);
118:    if (!file || locked) return;
166:            {needsKey && <KeyPanel current={userKey} onChange={changeKey} />}
168:              className={`dropzone${dragging ? " dragging" : ""}${locked ? " locked" : ""}`}
169:              aria-disabled={locked || undefined}
172:                if (!locked) setDragging(true);
183:              <p className="caption">{locked ? "Add your OpenAI API key above first." : "JPEG, PNG or WebP. Large photos are shrunk before upload."}</p>
184:              <button type="button" className="btn btn-primary" onClick={() => input.current?.click()} disabled={locked}>
212:                    {needsKey && !userKey && <KeyPanel current={null} onChange={changeKey} />}
213:                    <ErrorPanel error={error} onRetry={lastUpload && !locked ? () => start(lastUpload) : undefined} />
```

</details>

### 🤖 Claude

The diagnostic is from before my edit. `KeyPanel` is only used inside the client `Decoder`, so I'll drop its `"use client"` to clear the serialisable-props warning. Then typecheck, lint and tests:

<details><summary>🔧 Bash: Typecheck, lint and run all tests</summary>

```
{
  "command": "head -1 app/components/AskPanel.tsx; sed -i '' '1{/\"use client\";/d;}' app/components/KeyPanel.tsx && sed -i '' '1{/^$/d;}' app/components/KeyPanel.tsx; head -2 app/components/KeyPanel.tsx; npm run typecheck 2>&1 | tail -5 && npm run lint 2>&1 | tail -5 && npm test 2>&1 | tail -5",
  "description": "Typecheck, lint and run all tests"
}
```

</details>

<details><summary>Result</summary>

```
"use client";
import { useState } from "react";
import { looksLikeKey } from "@/lib/web/upload";
> utility-bill-decoder@0.1.0 typecheck
> next typegen && tsc --noEmit

Generating route types...
✓ Types generated successfully
  58 |   }, []);
  59 |  react-hooks/set-state-in-effect

✖ 1 problem (1 error, 0 warnings)

 Test Files  22 passed (22)
      Tests  303 passed (303)
   Start at  16:24:56
   Duration  1.34s (import 48%, tests 42%, transform 9%, worker 2%)
[This command modified 1 file you've previously read: app/components/KeyPanel.tsx. Call Read before editing.]
```

</details>

### 🤖 Claude

Lint flags a synchronous `setState` in the effect. I'll move it into the async callback:

<details><summary>🔧 Bash: Fix lint and run production build</summary>

```
{
  "command": "python3 - <<'EOF'\np='app/components/Decoder.tsx'\ns=open(p).read()\ns=s.replace('''    setKeyState(getUserKey());\n    void fetchNeedsKey().then(setNeedsKey);''','''    // sessionStorage is read after mount (not during render) to keep server and client HTML identical.\n    void fetchNeedsKey().then((needs) => {\n      setKeyState(getUserKey());\n      setNeedsKey(needs);\n    });''')\nopen(p,'w').write(s)\nEOF\nnpm run lint 2>&1 | tail -3 && npm run build 2>&1 | grep -E \"Route|api|○|ƒ|rror\" | head -12",
  "description": "Fix lint and run production build"
}
```

</details>

<details><summary>Result</summary>

```
> utility-bill-decoder@0.1.0 lint
> eslint

> Build error occurred
Error: Turbopack build failed with 1 error:
./app/api/status/route.ts:7:14
Error: Route segment config "dynamic" is not compatible with `nextConfig.cacheComponents`. Please remove it. Read more: https://nextjs.org/docs/app/guides/migrating-to-cache-components
Ecmascript file had an error
    at printBuildErrors (~/code/app-challenge-01/source/node_modules/next/dist/build/print-build-errors.js:134:15)
```

</details>

### 🤖 Claude

With `cacheComponents` on, a GET handler may be prerendered at build time, which would bake in "needs key" from the build environment. Checking the bundled docs for the right way:

<details><summary>🔧 Bash: Find Next docs on route handlers with cache components</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source/node_modules/next/dist/docs && grep -rl \"cacheComponents\" . | grep -i \"route\" | head; grep -rn -B2 -A12 \"Route Handlers\" $(grep -rl \"cacheComponents\" . | grep -i \"route-handler\\|route\\.md\" | head -1) | grep -iE \"connection|prerender|dynamic|static\" | head -15",
  "description": "Find Next docs on route handlers with cache components"
}
```

</details>

<details><summary>Result</summary>

```
messages/blocking-route.md
app/api-reference/file-conventions/route-segment-config/ensureStatic.md
app/api-reference/file-conventions/route.md
app/api-reference/file-conventions/route-segment-config/prefetch.md
app/api-reference/file-conventions/route-segment-config/instant.md
app/api-reference/file-conventions/route-segment-config/dynamicParams.md
app/api-reference/file-conventions/route-segment-config/index.md
app/api-reference/file-conventions/route-segment-config/runtime.md
app/api-reference/functions/use-router.md
app/getting-started/route-handlers.md
```

</details>

<details><summary>🔧 Bash: Read route handler caching behaviour</summary>

```
{
  "command": "grep -n -i -A6 \"cache components\\|cacheComponents\\|prerender\" app/getting-started/route-handlers.md | head -50",
  "description": "Read route handler caching behaviour"
}
```

</details>

<details><summary>Result</summary>

````
53:> **Good to know**: The `dynamic` export is not supported when [Cache Components](../api-reference/config/next-config-js/cacheComponents.md) is enabled. See [caching GET handlers with Cache Components](#with-cache-components) for the supported approach.
54-
55-```ts filename="app/items/route.ts" switcher
56-export const dynamic = 'force-static'
57-
58-export async function GET() {
59-  const res = await fetch('https://data.mongodb-api.com/...', {
--
89:#### With Cache Components
90-
91:When [Cache Components](caching.md) is enabled, `GET` Route Handlers follow the same model as normal UI routes in your application. They run at request time by default, can be prerendered when they don't access uncached or runtime data, and you can use `use cache` to include uncached data in the static response.
92-
93:**Static example** - doesn't access uncached or runtime data, so it will be prerendered at build time:
94-
95-```tsx filename="app/api/project-info/route.ts"
96-export async function GET() {
97-  return Response.json({
98-    projectName: 'Next.js',
99-  })
--
103:**Dynamic example** - reads a random value. During the build, prerendering stops when `Math.random()` is called, deferring to request-time rendering:
104-
105-```tsx filename="app/api/random-number/route.ts"
106-export async function GET() {
107-  return Response.json({
108-    randomNumber: Math.random(),
109-  })
--
113:**Runtime data example** - accesses request-specific data. Prerendering terminates when runtime APIs like `headers()` are called:
114-
115-```tsx filename="app/api/user-agent/route.ts"
116-import { headers } from 'next/headers'
117-
118-export async function GET() {
119-  const headersList = await headers()
--
126:> **Good to know**: Prerendering stops if the `GET` handler accesses network requests, database queries, async file system operations, request object properties (like `req.url`, `request.headers`, `request.cookies`, `request.body`), runtime APIs like [`cookies()`](../api-reference/functions/cookies.md), [`headers()`](../api-reference/functions/headers.md), [`connection()`](../api-reference/functions/connection.md), or [random values and timestamps](caching.md#random-values-and-timestamps).
127-
128:**Cached example** - accesses uncached data (database query) but caches it with `use cache`, allowing it to be included in the prerendered response:
129-
130-```tsx filename="app/api/products/route.ts"
131-import { cacheLife } from 'next/cache'
132-
133-export async function 
… [50 more characters truncated]
````

</details>

### 🤖 Claude

Using `await connection()` forces request-time evaluation:

<details><summary>🔧 Bash: Fix status route and rebuild</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat > app/api/status/route.ts <<'EOF'\n/**\n * GET /api/status — whether the page must ask for the visitor's own OpenAI key\n * (record 010 §9). Reveals only whether a server key exists, never the key.\n */\nimport { connection } from \"next/server\";\nimport { serverHasKey } from \"@/lib/web/byok\";\n\nexport async function GET() {\n  await connection(); // evaluate per request: the key is runtime config, not build-time\n  return Response.json({ needsKey: !serverHasKey() }, { headers: { \"cache-control\": \"no-store\" } });\n}\nEOF\nnpm run build 2>&1 | grep -E \"api|○|ƒ|◐|rror\" | head -12; npm run typecheck 2>&1 | tail -1",
  "description": "Fix status route and rebuild"
}
```

</details>

<details><summary>Result</summary>

```
┌ ○ /
├ ○ /_not-found
├ ƒ /api/ask
├ ƒ /api/extract
└ ƒ /api/status
○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
✓ Types generated successfully
```

</details>

### 🤖 Claude

Build is clean and `/api/status` is dynamic. Now an end-to-end check of BYOK mode: the production server with the server key blanked, then a real training bill sent with the key in the header.

<details><summary>🔧 Bash: Start server without key; test status and key errors</summary>

```
{
  "command": "(OPENAI_API_KEY= npx next start -p 3100 > /private/tmp/claude-502/s/[number]/scratchpad/byok-server.log 2>&1 &) ; for i in $(seq 1 30); do curl -s localhost:3100/api/status >/dev/null 2>&1 && break; perl -e 'select(undef,undef,undef,0.5)'; done; echo \"status: $(curl -s localhost:3100/api/status)\"; B=$(ls ../context/train/bills/ | grep -i lesco_0006 | head -1); echo \"bill file: $B\"; echo \"no key: $(curl -s -X POST -F \"bill=@../context/train/bills/$B\" localhost:3100/api/extract)\"; echo \"bad key: $(curl -s -X POST -H 'x-openai-key: nope' -F \"bill=@../context/train/bills/$B\" localhost:3100/api/extract)\"; echo \"wrong key: $(curl -s -X POST -H \"x-openai-key: sk-$(printf 'z%.0s' {1..40})\" -F \"bill=@../context/train/bills/$B\" localhost:3100/api/extract)\"",
  "description": "Start server without key; test status and key errors",
  "timeout": 90000
}
```

</details>

<details><summary>Result</summary>

```
status: {"needsKey":true}
bill file: LESCO_0006.png
no key: {"error":{"kind":"missing_key","status":401,"title":"Add your OpenAI API key","message":"This copy of the app has no key of its own. Enter your OpenAI API key above to read a bill."}}
bad key: {"error":{"kind":"key_rejected","status":401,"title":"That doesn't look like an OpenAI API key","message":"Keys start with \"sk-\". Copy the whole key from the OpenAI dashboard and try again."}}
wrong key: {"type":"error","error":{"kind":"key_rejected","status":401,"title":"Your OpenAI API key was rejected","message":"Check the key is complete and still active in the OpenAI dashboard, then enter it again."}}
```

</details>

### 🤖 Claude

All three key errors read correctly. Now a real key in the header (read from `.env`, not printed):

<details><summary>🔧 Bash: Run real extraction with key in header</summary>

```
{
  "command": "K=$(grep '^OPENAI_API_KEY=' .env | cut -d= -f2- | tr -d '\"'\"'\"' '); time curl -s -N -X POST -H \"x-openai-key: $K\" -F \"bill=@../context/train/bills/LESCO_0006.png\" localhost:3100/api/extract > /private/tmp/claude-502/s/[number]/scratchpad/byok-extract.ndjson; cut -c1-120 /private/tmp/claude-502/s/[number]/scratchpad/byok-extract.ndjson; node -e '\nconst l=require(\"fs\").readFileSync(process.argv[1],\"utf8\").trim().split(\"\\n\").map(JSON.parse).find(e=>e.type===\"verified\");\nif(!l)process.exit(1);\nconst {bill}=l.view; require(\"fs\").writeFileSync(process.argv[2], JSON.stringify({bill, question_id: Object.keys({})[0]}));\nconsole.log(\"payable\", l.view.level1?.payable_within_due_date ?? l.view.level1?.total_payable ?? Object.keys(l.view));\n' /private/tmp/claude-502/s/[number]/scratchpad/byok-extract.ndjson /private/tmp/claude-502/s/[number]/scratchpad/bill.json",
  "description": "Run real extraction with key in header",
  "timeout": 240000
}
```

</details>

<details><summary>Result</summary>

```
curl -s -N -X POST -H "x-openai-key: $K" -F  localhost:3100/api/extract >   0.00s user 0.01s system 0% cpu 15.688 total
{"type":"progress","stage":"read_done","which":"first"}
{"type":"progress","stage":"read_done","which":"second"}
{"type":"verified","view":{"verified":true,"level1":{"provider":"LESCO","tariff":"A-2a(04)","sanctioned_load_kw":1,"bill
payable 44912
```

</details>

### 🤖 Claude

Extraction works with the visitor's key (15.7 s, verified). Now both question paths:

<details><summary>🔧 Bash: Test standard and free-form questions with key</summary>

```
{
  "command": "K=$(grep '^OPENAI_API_KEY=' .env | cut -d= -f2- | tr -d '\"'\"'\"' '); S=/private/tmp/claude-502/s/[number]/scratchpad; node -e 'const b=JSON.parse(require(\"fs\").readFileSync(process.argv[1])).bill; const fs=require(\"fs\"); fs.writeFileSync(process.argv[2],JSON.stringify({bill:b,question_id:\"Q1\"})); fs.writeFileSync(process.argv[3],JSON.stringify({bill:b,question:\"Which single charge is the biggest part of my bill?\"}));' $S/bill.json $S/q1.json $S/qf.json; grep -o '\"Q[0-9]*\"' lib/level2/calculators.ts | head -2; for f in q1 qf; do curl -s -X POST -H \"x-openai-key: $K\" -H 'content-type: application/json' --data @$S/$f.json localhost:3100/api/ask | cut -c1-300; echo; done; echo \"ask no key: $(curl -s -X POST -H 'content-type: application/json' --data @$S/q1.json localhost:3100/api/ask | cut -c1-80)\"; grep -ci \"sk-\" $S/byok-server.log",
  "description": "Test standard and free-form questions with key",
  "timeout": 120000
}
```

</details>

<details><summary>Result</summary>

```
"Q1"
"Q1"
{"question":"Is this a net-metered (solar) connection or a standard connection? How did you tell?","answer":"This is a standard connection, not a net-metered (solar) one. The bill shows no sign of net metering: there is no \"net metering\" text, no export (solar) meter register, no net-metering cred

{"question":"Which single charge is the biggest part of my bill?","answer":"The biggest single charge shown on your bill is Total Electricity Charges at PKR 3,777.49. The total taxes are PKR 1,723.51, which is smaller.","source":"model","estimate":false,"interpretation":null,"tools":["calculate"]}
ask no key: {"error":{"kind":"missing_key","status":401,"title":"Add your OpenAI API key","m
0
```

</details>

<details><summary>🔧 Skill</summary>

```
{
  "skill": "claude-in-chrome"
}
```

</details>

<details><summary>Result</summary>

```
Launching skill: claude-in-chrome
```

</details>

<details><summary>🔧 ToolSearch: select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__clau</summary>

```
{
  "query": "select:mcp__claude-in-chrome__tabs_context_mcp,mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__tabs_create_mcp,mcp__claude-in-chrome__tabs_close_mcp,mcp__claude-in-chrome__find,mcp__claude-in-chrome__form_input"
}
```

</details>

<details><summary>Result</summary>

```
[tool_reference]
[tool_reference]
[tool_reference]
[tool_reference]
[tool_reference]
[tool_reference]
[tool_reference]
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__tabs_context_mcp</summary>

```
{
  "createIfEmpty": true
}
```

</details>

<details><summary>Result</summary>

```
{"availableTabs":[{"tabId":[number],"title":"New Tab","url":"chrome://newtab/"}],"tabGroupId":[number]}


Tab Context:
- Available tabs:
  • tabId [number]: "New Tab" ("chrome://newtab/")
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__navigate: http://localhost:3100</summary>

```
{
  "tabId": [number],
  "url": "http://localhost:3100"
}
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__computer: screenshot</summary>

```
{
  "action": "screenshot",
  "tabId": [number],
  "scale": 0.6
}
```

</details>

<details><summary>Result</summary>

```
Navigated to http://localhost:3100/


Tab Context:
- Executed on tabId: [number]
- Available tabs:
  • tabId [number]: "http://localhost:3100/" ("http://localhost:3100/")
```

</details>

<details><summary>Result</summary>

```
Successfully captured screenshot (913x470, jpeg) - ID: ss_6437emzls — 0.6-scale view; coordinate frame: 1521x784.


Tab Context:
- Executed on tabId: [number]
- Available tabs:
  • tabId [number]: "Utility Bill Decoder" ("http://localhost:3100/")
[image omitted]
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__computer: left_click</summary>

```
{
  "action": "left_click",
  "tabId": [number],
  "coordinate": [
    700,
    393
  ],
  "action_summary": "Focuses the API key field"
}
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__computer: type</summary>

```
{
  "action": "type",
  "tabId": [number],
  "text": "not-a-key",
  "action_summary": "Types a dummy invalid value in the key field"
}
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__computer: key</summary>

```
{
  "action": "key",
  "tabId": [number],
  "text": "Enter",
  "action_summary": "Submits the key form locally"
}
```

</details>

<details><summary>🔧 mcp__claude-in-chrome__computer: zoom</summary>

```
{
  "action": "zoom",
  "tabId": [number],
  "region": [
    320,
    320,
    1200,
    460
  ],
  "scale": 0.7
}
```

</details>

<details><summary>Result</summary>

```
Clicked at (700, 393)


Tab Context:
- Executed on tabId: [number]
- Available tabs:
  • tabId [number]: "Utility Bill Decoder" ("http://localhost:3100/")
```

</details>

<details><summary>Result</summary>

```
Typed "not-a-key"


Tab Context:
- Executed on tabId: [number]
- Available tabs:
  • tabId [number]: "Utility Bill Decoder" ("http://localhost:3100/")
```

</details>

<details><summary>Result</summary>

```
Pressed 1 key: Enter


Tab Context:
- Executed on tabId: [number]
- Available tabs:
  • tabId [number]: "Utility Bill Decoder" ("http://localhost:3100/")
```

</details>

<details><summary>Result</summary>

```
Successfully captured zoomed screenshot of region (320,320) to (1200,460) - 1098x174 pixels


Tab Context:
- Executed on tabId: [number]
- Available tabs:
  • tabId [number]: "Utility Bill Decoder" ("http://localhost:3100/")
[image omitted]
```

</details>

### 🤖 Claude

UI works. Next I'll clean up, then write the docs: record 010 §9, a note in `.env.example`, and the PLAN entries.

<details><summary>🔧 mcp__claude-in-chrome__tabs_close_mcp</summary>

```
{
  "tabId": [number]
}
```

</details>

<details><summary>Result</summary>

```
Closed tab 627191150. Group is now empty (auto-removed).


Tab Context:
- Available tabs:
```

</details>

<details><summary>🔧 Bash: Stop server, remove bill data, list record 010 sections</summary>

```
{
  "command": "pkill -f \"next start -p 3100\"; rm -f /private/tmp/claude-502/s/[number]/scratchpad/{bill,q1,qf}.json /private/tmp/claude-502/s/[number]/scratchpad/byok-extract.ndjson; grep -n \"^## \\|^[0-9]*\\. \\*\\*\" docs/decisions/010-web-app.md",
  "description": "Stop server, remove bill data, list record 010 sections"
}
```

</details>

<details><summary>Result</summary>

```
6:## Context
10:## Decisions
12:1. **Stateless server.** The browser keeps the extracted `Bill`; each question sends it back and the route validates it with the Zod `Bill` schema. No database, no sessions, nothing saved.
13:2. **One streamed extraction request.** `POST /api/extract` (multipart, `maxDuration = 300`) runs `verifyBill` and streams newline-delimited JSON: progress events (each read finishing, then any targeted re-read with the number of disputed values), then the verified result, or an error. The page shows these as steps with an elapsed-time counter.
15:3. **Browser-side resize.** Images are decoded in the browser (EXIF rotation honoured) and re-encoded as JPEG only when the long side exceeds 3,200 px or the file exceeds 3 MB; uploads must be under 4 MB. 3,200 px keeps more detail than the 2,400 px reads so the zoomed re-read crops stay sharp.
16:4. **What the page receives** (`lib/web/view.ts`): the bill, its Level 1 object, per-field confidence and plain-language flags (values blanked after an unresolved dispute, or unconfirmed). The two reads' raw values are not sent. A read with fewer than two of bill month, due date, units, current bill and payable amount is rejected as "not a bill".
17:5. **Questions** (`POST /api/ask`):
21:6. **Errors** (`lib/web/errors.ts`) show a title and the next step, never raw API text or paths: missing key (with the `.env` fix), unreadable image, not a bill, too large, unsupported type, AI service unavailable.
22:7. **Page order: answer first** (UI review, 2026-12-05). After upload the header shrinks and the results lead with "Pay PKR X by <date>", the late amount, units and this month's charges; then four common questions; then **how the bill adds up** (`lib/web/breakdown.ts`: charges + taxes = this month's charges, plus arrears and a separately billed fuel adjustment = payable, as one violet bar and a written sum; a gap over PKR 1 is shown as a labelled difference, never hidden); then the itemised charges and taxes, history (columns empty for every month hidden; KE's 3-month amounts explained), registers, and dates and readings collapsed (opened automatically when one is flagged). The bill image opens full size so flagged values can be compared with it. On phones the answer comes before the image and question buttons show the full question.
23:8. **CSV generation stays a command** (`npm run generate`), noted in the page footer. A button was not added: a full run takes minutes and must not run on Vercel (record
… [25 more characters truncated]
```

</details>

<details><summary>🔧 Bash: Record BYOK decision and update env example</summary>

```
{
  "command": "python3 - <<'EOF'\np='docs/decisions/010-web-app.md'\ns=open(p).read()\ns=s.replace('''8. **CSV generation stays a command**''','''9. **Bring your own key on the public deployment** (M8, 2026-12-05). The Vercel deployment has no `OPENAI_API_KEY`, so a public link can't spend the owner's credits. Options considered: per-IP rate limit in code (best-effort across instances), Vercel Firewall rate rule, spend cap only, or BYOK; the user chose BYOK. `GET /api/status` reports only whether a server key exists. Without one, the page shows a key panel above the upload (upload locked until a key is entered); the key is kept in `sessionStorage` and sent in the `x-openai-key` header on `/api/extract` and `/api/ask`. The server checks its shape (`sk-…`), then runs the pipeline inside `withApiKey` (`AsyncLocalStorage`), so every `getClient()` call in that request uses the visitor's key with no change to the pipeline. The key is never stored, cached across requests or logged. A server key, when set (local runs, `npm run generate`), always wins and the panel is not shown. Errors caused by the visitor's key are worded for them (`lib/web/byok.ts`: rejected key, or no access to a named model) and clear the stored key so the panel asks again. Checked with `next start` and no server key: status, missing/malformed/rejected key errors, a real extraction of LESCO_0006 and both question paths; no key in the server log.\n8. **CSV generation stays a command**''')\ns=s.replace('missing key (with the `.env` fix)','missing key (with the `.env` fix, or the visitor\\'s-key wording in §9)')\nopen(p,'w').write(s)\np='.env.example'\ns=open(p).read()\ns=s.replace('# OpenAI API key (required)','# OpenAI API key. Required for `npm run generate` and `npm run eval`.\\n# Optional for the web app: when unset (as on the public deployment), the page asks\\n# each visitor for their own key (bring your own key, docs/decisions/010-web-app.md §9).')\nopen(p,'w').write(s)\nEOF\ngrep -n \"^8\\. \\|^9\\. \" docs/decisions/010-web-app.md | cut -c1-60",
  "description": "Record BYOK decision and update env example"
}
```

</details>

<details><summary>Result</summary>

```
23:9. **Bring your own key on the public deployment** (M8, 2
24:8. **CSV generation stays a command** (`npm run generate`
```

</details>

<details><summary>🔧 Bash: Fix section order, update PLAN, rerun tests</summary>

```
{
  "command": "awk 'NR==23{h=$0;next} NR==24{print;print h;next}1' docs/decisions/010-web-app.md > /private/tmp/claude-502/s/[number]/scratchpad/010.md && mv /private/tmp/claude-502/s/[number]/scratchpad/010.md docs/decisions/010-web-app.md && grep -n \"^8\\. \\|^9\\. \" docs/decisions/010-web-app.md | cut -c1-40; cd .. && python3 - <<'EOF'\np='PLAN.md'\ns=open(p).read()\ns=s.replace('''- [ ] 🧑 Create a **public** GitHub repo; push\n- [ ] 🧑 Vercel login / project link\n- [ ] Deploy; set env vars; test with a training bill on the public URL''','''- [x] Pre-publish audit of the full history: no bill images, `.env`, `context/` files or real identifiers\n- [x] Bring your own key: no OpenAI key on Vercel; the page asks visitors for theirs (record 010 §9)\n- [ ] 🧑 Create a **public** GitHub repo; push\n- [ ] 🧑 Vercel login / project link\n- [ ] Deploy (root `source/`, no `OPENAI_API_KEY`); test with a training bill on the public URL''')\ns=s.replace('''Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\n''','''Newest first. One line per notable event: milestone done, eval result, decision change, blocker.\n\n- **Sat 16:35**: M8 started. Full-history audit clean. Bring-your-own-key chosen over rate limiting (record 010 §9): `/api/status`, key panel, `x-openai-key` header, `withApiKey` (AsyncLocalStorage) so the pipeline is unchanged; server key wins when set. Tested with `next start` and no server key (errors, real LESCO_0006 extraction, both question paths, no key in logs). 314 tests pass; build clean. Seen, not fixed: a free-form answer called the \"Total Electricity Charges\" subtotal the \"biggest single charge\".''')\nopen(p,'w').write(s)\nEOF\ncd source && npm test 2>&1 | grep Tests",
  "description": "Fix section order, update PLAN, rerun tests"
}
```

</details>

<details><summary>Result</summary>

```
23:8. **CSV generation stays a command**
24:9. **Bring your own key on the public
      Tests  303 passed (303)
```

</details>

<details><summary>🔧 Bash: Commit BYOK work</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && sed -i '' 's/ 314 tests pass; build clean\\. Seen/ 303 tests pass; build clean. Seen/' PLAN.md && git add -A && git status --short && git commit -q -m \"M8: bring your own OpenAI key on the public deployment\n\nThe Vercel deployment carries no OPENAI_API_KEY. /api/status tells the\npage whether a server key exists; without one the page asks for the\nvisitor's key (sessionStorage only) and sends it in x-openai-key. The\nroutes run the pipeline inside withApiKey (AsyncLocalStorage), so every\ngetClient() call uses it and the pipeline itself is unchanged. A server\nkey always wins. Key errors are worded for the visitor. Record 010 §9.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\" && git log --oneline -1",
  "description": "Commit BYOK work"
}
```

</details>

<details><summary>Result</summary>

```
M  PLAN.md
M  source/.env.example
M  source/app/api/ask/route.ts
M  source/app/api/extract/route.ts
A  source/app/api/status/route.ts
M  source/app/components/Decoder.tsx
A  source/app/components/KeyPanel.tsx
M  source/app/components/client.ts
M  source/app/globals.css
M  source/docs/decisions/010-web-app.md
M  source/lib/openai.ts
A  source/lib/web/byok.test.ts
A  source/lib/web/byok.ts
M  source/lib/web/upload.ts
f3af664 M8: bring your own OpenAI key on the public deployment
```

</details>

### 🤖 Claude

Committed. Creating the public repo and pushing, as you approved:

<details><summary>🔧 Bash: Create public GitHub repo and push main</summary>

```
{
  "command": "gh repo create utility-bill-decoder --public --source . --remote origin --push --description \"Reads Pakistani electricity bills (K-Electric, LESCO, IESCO), extracts the details and answers questions about them. 10P App Challenge 001.\" 2>&1 | tail -4; git remote -v | head -1; gh repo view --json visibility,url",
  "description": "Create public GitHub repo and push main"
}
```

</details>

<details><summary>Result</summary>

```
https://github.com/ali-kazmi85/utility-bill-decoder
To https://github.com/ali-kazmi85/utility-bill-decoder.git
 * [new branch]      HEAD -> main
branch 'main' set up to track 'origin/main'.
origin	https://github.com/ali-kazmi85/utility-bill-decoder.git (fetch)
{"url":"https://github.com/ali-kazmi85/utility-bill-decoder","visibility":"PUBLIC"}
```

</details>

<details><summary>🔧 Bash: Add .vercelignore and link Vercel project</summary>

```
{
  "command": "cd ~/code/app-challenge-01/source && cat > .vercelignore <<'EOF'\n# Keep local secrets and caches out of CLI deployments (record 010 §9: no OpenAI key on Vercel).\n.env\n.env.*\n!.env.example\n.cache\n.next\nnode_modules\nEOF\nvercel link --yes --project utility-bill-decoder 2>&1 | grep -vE '^\\s*$' | tail -4",
  "description": "Add .vercelignore and link Vercel project",
  "timeout": 120000
}
```

</details>

<details><summary>Result</summary>

```
Loading scopes…
Searching for existing projects…
> Auto-detected Project Settings for Next.js
Linked to ali-kazmi-s-projects/utility-bill-decoder (created .vercel)
```

</details>

<details><summary>🔧 Bash: Check env is empty and deploy to production</summary>

```
{
  "command": "vercel env ls 2>&1 | tail -3; vercel deploy --prod --yes 2>&1 | grep -vE '^\\s*$' | tail -6",
  "description": "Check env is empty and deploy to production",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
- `vercel env add`
- `vercel env rm`
- `vercel env pull`
    {
      "command": "vercel deploy --prod",
      "when": "Promote to production"
    }
  ]
}
```

</details>

<details><summary>🔧 Bash: Deploy and capture full output</summary>

```
{
  "command": "vercel deploy --prod --yes > /private/tmp/claude-502/s/[number]/scratchpad/deploy.log 2>&1; echo exit $?; grep -iE \"error|url|https://|production|status|message\" /private/tmp/claude-502/s/[number]/scratchpad/deploy.log | head -20",
  "description": "Deploy and capture full output",
  "timeout": 600000
}
```

</details>

<details><summary>Result</summary>

```
exit 0
Inspect: https://vercel.com/ali-kazmi-s-projects/utility-bill-decoder/6qZEpToKwqfVau8iXLVR1J6S35gV [1s]
Production: https://utility-bill-decoder-5pan518k9-ali-kazmi-s-projects.vercel.app [1s]
Building: Warning: Detected "engines": { "node": ">=24" } in your `package.json` that will automatically upgrade when a new major Node.js Version is released. Learn More: https://vercel.link/node-version
Building: You can learn more, including how to opt-out if you'd not like to participate in this anonymous program, by visiting the following URL:
Building: https://nextjs.org/telemetry
Building: Creating an optimized production build ...
Building: Warning: Detected "engines": { "node": ">=24" } in your `package.json` that will automatically upgrade when a new major Node.js Version is released. Learn More: https://vercel.link/node-version
Building: └ ƒ /api/status
[2K[1A[2K[GProduction: https://utility-bill-decoder-5pan518k9-ali-kazmi-s-projects.vercel.app [39s]
Aliased: https://utility-bill-decoder-seven.vercel.app [39s]
  "status": "ok",
    "url": "https://utility-bill-decoder-5pan518k9-ali-kazmi-s-projects.vercel.app",
    "inspectorUrl": "https://vercel.com/ali-kazmi-s-projects/utility-bill-decoder/6qZEpToKwqfVau8iXLVR1J6S35gV",
    "target": "production",
    "deploymentApiUrl": "https://api.vercel.com/v13/deployments/dpl_6qZEpToKwqfVau8iXLVR1J6S35gV"
  "message": "Deployment utility-bill-decoder-5pan518k9-ali-kazmi-s-projects.vercel.app ready.",
      "when": "Promote to production"
```

</details>

### 🤖 Claude

Deployed. Now the public URL: status, key errors, then a real training bill:

<details><summary>🔧 Bash: Test public URL status and missing key</summary>

```
{
  "command": "U=https://utility-bill-decoder-seven.vercel.app; echo \"home: $(curl -s -o /dev/null -w '%{http_code}' $U)\"; echo \"status: $(curl -s $U/api/status)\"; echo \"no key: $(curl -s -X POST -F \"bill=@../context/train/bills/KESC_0008.jpg\" $U/api/extract | cut -c1-90)\" ; ls ../context/train/bills/",
  "description": "Test public URL status and missing key",
  "timeout": 60000
}
```

</details>

<details><summary>Result</summary>

```
home: 200
status: {"needsKey":true}
no key: 
IESCO_0004.jpg
KESC_0004.png
KESC_0008.png
LESCO_0005.png
LESCO_0006.png
```

</details>

<details><summary>🔧 Bash: Real extraction and question on public URL</summary>

```
{
  "command": "U=https://utility-bill-decoder-seven.vercel.app; B=../context/train/bills/KESC_0008.png; echo \"no key: $(curl -s -X POST -F \"bill=@$B\" $U/api/extract | cut -c1-90)\"; K=$(grep '^OPENAI_API_KEY=' .env | cut -d= -f2- | tr -d '\"'\"'\"' '); S=/private/tmp/claude-502/s/[number]/scratchpad; curl -s -N -w '\\n%{time_total}s\\n' -X POST -H \"x-openai-key: $K\" -F \"bill=@$B\" $U/api/extract > $S/pub.ndjson; cut -c1-110 $S/pub.ndjson; node -e 'const fs=require(\"fs\");const e=fs.readFileSync(process.argv[1],\"utf8\").split(\"\\n\").filter(l=>l.startsWith(\"{\")).map(JSON.parse).find(e=>e.type===\"verified\");fs.writeFileSync(process.argv[2],JSON.stringify({bill:e.view.bill,question_id:\"Q1\"}));' $S/pub.ndjson $S/pq.json && curl -s -X POST -H \"x-openai-key: $K\" -H 'content-type: application/json' --data @$S/pq.json $U/api/ask | cut -c1-200; rm -f $S/pub.ndjson $S/pq.json",
  "description": "Real extraction and question on public URL",
  "timeout": 330000
}
```

</details>

<details><summary>Result</summary>

```
no key: {"error":{"kind":"missing_key","status":401,"title":"Add your OpenAI API key","message":"T
{"type":"progress","stage":"read_done","which":"first"}
{"type":"progress","stage":"read_done","which":"second"}
{"type":"verified","view":{"verified":true,"level1":{"provider":"KE","tariff":"A1-R","sanctioned_load_kw":3,"b

22.079536s
{"question":"Is this a net-metered (solar) connection or a standard connection? How did you tell?","answer":"This is a standard connection, not a net-metered (solar) one. The bill shows no sign of net
```

</details>

### 🤖 Claude

The public URL works end to end: KE bill verified in 22 s and the question answered. Last steps: put the URL in a README (the full README is M9, so this is a short stub), tick PLAN, commit and push.

<details><summary>🔧 Bash: Add README stub, tick PLAN, commit and push</summary>

```
{
  "command": "cd ~/code/app-challenge-01 && ls README.md source/README.md 2>&1 | grep -v \"No such\"; cat > source/README.md <<'EOF'\n# Utility Bill Decoder\n\nReads Pakistani electricity bills (K-Electric, LESCO, IESCO), extracts the details and answers questions about them. 10P App Challenge 001.\n\n**Live app:** https://utility-bill-decoder-seven.vercel.app\n\nThe public deployment has no OpenAI key of its own: the page asks for your OpenAI API key, keeps it in the browser tab only and sends it with your requests (see [record 010 §9](docs/decisions/010-web-app.md)). Running locally with `OPENAI_API_KEY` in `source/.env` skips that step.\nEOF\npython3 - <<'EOF'\np='PLAN.md'\ns=open(p).read()\ns=s.replace('''- [ ] 🧑 Create a **public** GitHub repo; push\n- [ ] 🧑 Vercel login / project link\n- [ ] Deploy (root `source/`, no `OPENAI_API_KEY`); test with a training bill on the public URL\n- [ ] Add the URL to the README''','''- [x] 🧑 Create a **public** GitHub repo; push (github.com/ali-kazmi85/utility-bill-decoder)\n- [x] 🧑 Vercel login / project link (`source/`, linked via CLI; `.vercelignore` keeps `.env` out)\n- [x] Deploy (no `OPENAI_API_KEY`); test with a training bill on the public URL\n- [x] Add the URL to the README (stub; full README in M9)''')\ns=s.replace('| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ⬜ |','| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ✅ |')\ns=s.replace('## M8 — Publish\\n','## M8 — Publish ✅\\n')\ns=s.replace('''- **Sat 16:35**: M8 started.''','''- **Sat 16:50**: M8 done. Public repo pushed; deployed with `vercel deploy --prod` from `source/` to https://utility-bill-decoder-seven.vercel.app (no env vars). On the public URL: status says a key is needed, missing key refused, KESC_0008 verified in 22 s with a visitor key, Q1 answered. Redeploy with `vercel deploy --prod` from `source/` (no Git integration: the app's root is `source/`). Next: M9.\n- **Sat 16:35**: M8 started.''')\nopen(p,'w').write(s)\nEOF\ngrep -n \"M8\" PLAN.md | head -3; git add -A && git commit -q -m \"M8 done: Vercel deployment with bring-your-own-key, live URL in README\n\n.vercelignore keeps .env and caches out of CLI deployments so no key\nreaches Vercel. Tested on the public URL with a training bill.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\" && git push -q && git status -sb | head -1",
  "description": "Add README stub, tick PLAN, commit and push"
}
```

</details>

<details><summary>Result</summary>

```
23:| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ✅ |
27:If time runs short, the cut order is: stretch goals → Vercel deployment (M8 hosting) → second read limited to failing/high-value fields (M4) → UI polish. Never cut: M5, M6, README, `.env.example`.
109:## M8 — Publish ✅
## main...origin/main
```

</details>

### 🤖 Claude

M8 is done. The app is live at **https://utility-bill-decoder-seven.vercel.app** and the code is at **https://github.com/ali-kazmi85/utility-bill-decoder** (public).

**Before publishing:** I checked all 17 commits. None contain bill images, `.env`, `context/` files or real identifiers. The CNIC and account numbers in the tests are made up.

**Bring your own key** (written up in record 010 §9):
- Vercel has no OpenAI key, so a public link can't spend your credits. On load the page asks whether the server has a key. If it doesn't, it shows a key box and the upload stays locked until a key is entered.
- The key is kept only in that browser tab and sent with each request. The server uses it for that request only and never stores or logs it.
- The extraction and question code didn't need changing.
- If a server key is set, it always wins. So local runs and `npm run generate` work as before.
- Key errors are worded for the visitor: missing key, wrong format, key rejected, or no access to a named model. After one of these, the page asks for the key again.
- I added a `.vercelignore` so the CLI never uploads your local `.env`. Without it, Next.js would have loaded your key at build time.

**Tests:**
- Locally with no server key: all the key errors, a real LESCO_0006 extraction, and both kinds of question. No key showed up in the server log.
- In the browser: the key box and its format error display correctly. I didn't type your real key into the page; the real-key runs used curl.
- On the public URL: missing key is refused, and KESC_0008 was read and verified in 22 s with a key sent by the request, with Q1 answered.
- All 303 unit tests pass, and typecheck, lint and build are clean. PLAN.md and both commits are pushed.

**Things to know:**
- Redeploying is manual: run `vercel deploy --prod` from `source/`. Pushing to GitHub doesn't redeploy, because the app lives in `source/` and I didn't connect the repo to Vercel.
- `source/README.md` is a short placeholder with the live URL and the key explanation. The full README is part of M9.
- One free-form answer called the "Total Electricity Charges" subtotal the "biggest single charge". This wasn't caused by the key change. It's worth a look in M9 if there's time.

Next is M9, the submission package.
