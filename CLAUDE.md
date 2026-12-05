# Utility Bill Decoder — 10P App Challenge 001

AI app that reads Pakistani electricity bills (K-Electric, LESCO, IESCO), extracts structured details (Level 1), answers questions about them (Level 2), and wraps both in a web app.
**Deadline: Sunday 2026-12-06, 11:59 PM PKT.** Accuracy of the generated CSVs is what's scored; prioritise it over UI polish.

## Plan and progress

`PLAN.md` holds the milestones (M0–M9), task checklists and a progress log.
Check it at the start of a session. When a task is done, tick it, update the milestone status and add a progress-log line, in the same commit as the work.

## Where things are

- `context/` (git-ignored): the participant guide (`AI App Challenge — Participant Guide.docx`), `train/bills/` (5 bills), `test/bills/` (10 scored bills), `test/csv/` (CSV templates), `research/` (3 net-metered sample bills found online, one with unredacted personal data: never commit, share or show it).
- `source/`: all code and docs (submission layout). Decisions are in `source/docs/decisions/`. Read the relevant record before changing architecture, models, verification or net-metering logic, and update it when a decision changes.
- `output/`: generated `level1.csv` and `level2.csv`.
- `demo/`: optional demo video (≤ 3 min).

## Stack and design (see decision records)

- Next.js + TypeScript, deployed on Vercel. CSV generation is a local Node command, not a Vercel function. ([002](source/docs/decisions/002-tech-stack.md))
- Pipeline: vision extraction (strict structured outputs) → arithmetic checks + second read → **all numbers computed in code** → small model phrases the answer from computed facts only. ([001](source/docs/decisions/001-architecture.md), [004](source/docs/decisions/004-verification.md))
- OpenAI only. Model names come from env vars: extraction `gpt-6.2-sol`, verification `gpt-6.2-astra`, phrasing `gpt-5.4-mini`. ([003](source/docs/decisions/003-model-selection.md))
- Net-metered and meter-change bills follow [005](source/docs/decisions/005-net-metered-and-meter-change-bills.md).
- Which printed line maps to which Level 1 field, per layout (KE, IESCO/LESCO AMI, older LESCO), follows [008](source/docs/decisions/008-level1-layout-mapping.md).
- Level 2 question interpretations, facts, guards and fallback follow [009](source/docs/decisions/009-level2-answers.md).
- The web app (streamed extraction, stateless questions, free-form tools and guards, upload limits) follows [010](source/docs/decisions/010-web-app.md).
- Branding ([007](source/docs/decisions/007-branding.md)):
  - All UI follows [`source/docs/brand.md`](source/docs/brand.md) (10Pearls Indigo V2 for web): tokens, type, mesh, wave-dots, icons, logo, voice, brand checklist.
  - Never commit Avenir font files.
  - Use the black logo on light backgrounds and the white logo on dark ones.
- Testing ([006](source/docs/decisions/006-testing-strategy.md)):
  - Write tests **first** (Vitest) for deterministic code: calculators, normalisation, checks, Level 1 projection, CSV I/O.
  - Measure extraction against golden files for the training bills and research samples.
  - **Never** hand-label the 10 scored test bills.
  - Unit tests use recorded API responses, never the live API.

## Commands

Run from `source/` (Node 24+, Next.js 16.5; read `source/AGENTS.md`: check `node_modules/next/dist/docs/` before using Next APIs).

- `npm install`: install pinned dependencies
- `npm run dev`: dev server at http://localhost:3000
- `npm test` / `npm run test:watch`: Vitest unit tests (`lib/**/*.test.ts`, `scripts/**/*.test.ts`)
- `npm run typecheck`: `next typegen` + `tsc --noEmit`
- `npm run lint`: ESLint
- `npm run build`: production build
- `npm run eval`: extraction eval on the golden bills (`-- --bills A,B`, `--model`, `--detail`, `--effort`, `--rescore .cache/eval/<run>`; `--verify` for the full verified pipeline, `--degrade mild|harsh` for degraded copies); results in `evals/results/`
- `npm run generate`: verified extraction of `context/test/bills` → `output/level1.csv`, then Level 2 answers → `output/level2.csv` (`-- --only A,B`, `--fresh` to ignore the caches, `--draft-only` for Level 2 without the phrasing model, `--bills/--templates/--out <dir>`); caches, `review.json` and `level2-review.json` in `.cache/generate/`

## Non-negotiable rules (from the participant guide)

**Outputs**
- Both CSVs must be produced by code from the templates in `context/test/csv/`. Never hand-edit results.
- Keep column names, row order and `bill_id`/`question_id`/`question` unchanged. Write UTF-8 with a CSV library. No empty `json` or `answer` cells.
- `level1.csv`: one JSON object per bill on a single line, every field present (`null` when unavailable), numbers as numbers.

**Level 1 extraction**
- Extract values **as printed**. Never recalculate, round or correct amounts. Remove commas and currency labels.
- Credits and subsidies are negative (`38209CR` → `-38209`). Dates are `YYYY-MM-DD`; `bill_month` is `YYYY-MM`.
- `null` for anything not printed, blank, covered by a grey box or unreadable. **Don't guess:** a correct `null` scores, an invented value counts against.
- `provider` is `KE`, `LESCO` or `IESCO` (file names use `KESC` for KE).
- The printed **section** decides charges vs taxes, not the line's name. Skip blank and 0 lines. Keep repeated types as separate entries.
- If only a combined tax amount is printed: `taxes: []` and the amount goes in `total_taxes`.
- `payable_after_due_date` is the **highest** late amount when several are shown.

**Level 2 answers**
- Ground every answer in the bill only; no outside tariff data. Say so when the bill lacks a value.
- Numbers come from code. Label estimates and explain how they were made. State the interpretation used for ambiguous questions.
- English only, even when the bill is partly in Urdu.

**Everywhere**
- Never output personal identifiers: names, addresses, CNIC, account, reference, consumer or meter numbers. This includes logs, UI, docs and commits.
- `README.md` must list every model and service used, matching the code, plus the AI coding tools used.
- Every env var the code reads goes in `source/.env.example` with placeholder keys. Never commit `.env`.
- Banned: prebuilt invoice or receipt extraction services (Azure prebuilt-invoice, Textract AnalyzeExpense, Mindee).

## Working conventions

- Commit at each working milestone, with clear messages.
- Measure changes to prompts or models on the training bills and research samples before adopting them. Record notable results in the relevant decision record.
- Prompts sent to the model live in versioned files in the repo, not inline strings, because they are part of the submission's required trajectory.
