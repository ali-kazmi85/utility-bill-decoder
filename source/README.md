# Utility Bill Decoder

Reads Pakistani electricity bills (K-Electric, LESCO, IESCO), extracts the details (Level 1) and answers questions about them (Level 2). 10P App Challenge 001.

**Live app:** https://utility-bill-decoder-seven.vercel.app

**Demo video:** [`demo/demo.mp4`](../demo/demo.mp4) (2½ min): starting the app, uploading a bill, the extracted details, questions, and generating both CSVs. It was recorded with a script: the browser parts are the real app making live model calls, and the terminal parts replay real captured command output.

The public deployment has no OpenAI key of its own: the page asks for your OpenAI API key, keeps it in the browser tab only and sends it with your requests ([record 010 §9](docs/decisions/010-web-app.md)). Running locally with `OPENAI_API_KEY` in `source/.env` skips that step.

## Requirements

- **Node.js 24** or later (developed on 24.15) and npm.
- An OpenAI API key with access to the models below.
- Dependencies are pinned to exact versions in `package.json` and `package-lock.json` (Next.js 16.5.0, React 19.3.1, openai 7.71.0, zod 4.6.7, sharp 0.35.6, csv-parse 7.0.3, csv-stringify 6.9.0; Vitest and tsx for tests and scripts).

## Setup

All commands run from `source/`.

```bash
cd source
npm ci
cp .env.example .env      # then set OPENAI_API_KEY in .env
```

`.env.example` lists every variable the code reads: `OPENAI_API_KEY`, and optionally `EXTRACT_MODEL`, `VERIFY_MODEL` and `ANSWER_MODEL` (defaults shown in the file).

## Start the app

```bash
npm run dev               # development: http://localhost:3000
# or a production build:
npm run build && npm start
```

In the app: upload a bill image (PNG or JPG), see it on screen with the extracted details (summary amounts, dates, readings, charges, taxes, history), then ask questions about it. Errors are shown in plain words: missing or invalid API key, unreadable image, not a bill, file too large, model error.

## Generate the CSVs for a folder of bills

```bash
npm run generate -- --bills <folder of bill images> --templates <folder with level1.csv and level2.csv templates> --out ../output
```

- With the challenge files laid out as in this repo's working copy (`context/test/bills` and `context/test/csv`, not committed), plain `npm run generate` uses those folders and writes `../output/level1.csv` and `../output/level2.csv`.
- It fills the templates in their original order, runs the same extraction, verification and answering code as the app, and validates both files after writing (row order and IDs against the template, no empty cells, one-line JSON matching the Level 1 schema).
- Extractions and answers are cached in `.cache/generate/` by image hash, prompt versions and models; a re-run only calls the API for what changed. `--fresh` ignores the cache, `--only KESC_0002,LESCO_0001` limits the run, `--draft-only` writes Level 2 answers without the phrasing model.
- A full run on the 10 test bills takes a few minutes (about 20 s of model time per bill, 3 bills at a time; `--concurrency N` changes that). Per-bill check results go to `.cache/generate/review.json` and `level2-review.json`.

## Tests and checks

```bash
npm test                  # Vitest unit tests (recorded API responses, no live calls)
npm run typecheck
npm run lint
npm run eval              # extraction accuracy on the golden training bills (live API)
npm run eval -- --verify  # same, through the full verified pipeline
```

`npm run eval` needs the training bills in `context/train/bills/` (not committed). Results are saved in `evals/results/`.

## AI usage

**Models and APIs used by the solution** (all through the OpenAI Responses API with the official `openai` SDK; names come from env vars, defaults in `lib/config.ts`):

| Role | Model (env var) | Used for |
|---|---|---|
| Extraction | `gpt-6.2-sol` (`EXTRACT_MODEL`) | First read of the bill image → strict structured output (`prompts/extract.md`); targeted re-reads of disputed fields (`prompts/reread.md`) |
| Verification | `gpt-6.2-astra` (`VERIFY_MODEL`) | Independent second read of an enhanced copy of the image, compared field by field with the first |
| Phrasing and chat | `gpt-5.4-mini` (`ANSWER_MODEL`) | Phrasing Level 2 answers from facts computed in code (`prompts/answer.md`); free-form questions in the app with code-backed tools (`prompts/chat.md`) |

**Experiment only, not used by the solution:** `gpt-6-luna` through the OpenAI Decisions API was measured as a cheap check that could skip the second read, and rejected ([record 011](docs/decisions/011-decisions-api-gate.md); `npm run decisions-probe`).

**Other services:** Vercel (hosting of the public app). No OCR service, no invoice or receipt extraction service, no other AI provider. Image preprocessing (rotation, contrast, crops) is local code with `sharp`.

**AI coding tools:** Claude Code (Anthropic), model Claude Opus 5.5 (`claude-opus-5-5`), with one web-fetch subagent on Claude Haiku 5.5 during planning. Used for planning, research, all code, tests, prompts, docs and deployment. No other coding assistants.

**Trajectory:** every Claude Code session, the prompts typed into it and the prompts the solution sends to the models are in [`docs/trajectory/`](docs/trajectory/README.md) and [`prompts/`](prompts/).

## How it works

```
bill image ─► first read (sol) ──┐
          └─► enhanced image ─► second read (astra) ─► compare + arithmetic checks
                                                        │ disagreement
                                                        ▼
                                  targeted re-read on zoomed crops ─► value or null
                                                        │
              Level 1 JSON ◄── normalise (as printed) ──┘
              Level 2 facts ◄── calculators in code ─► phrasing (mini) ─► guards ─► answer
```

## Key design decisions

Full records with options, evidence and consequences are in [`docs/decisions/`](docs/decisions/README.md).

- **Model reads, code calculates** ([001](docs/decisions/001-architecture.md)). The vision model only transcribes what is printed; every number in an answer (sums, averages, percentages, estimates) is computed in TypeScript; the small model only phrases those facts.
- **Verification before trust** ([004](docs/decisions/004-verification.md)). Two independent reads by different models, 7 layout-aware arithmetic checks (charges + taxes = current bill, readings vs units, tax lines vs tax total, and more), targeted re-reads of disputed fields, and `null` when a value still can't be confirmed: a correct `null` beats an invented value.
- **Models chosen by measurement** ([003](docs/decisions/003-model-selection.md)). Candidates were compared on the training bills; the chosen pair scored 128/128 Level 1 fields on 8 golden bills, and the verified pipeline 322/322 of all values.
- **Explicit layout mapping** ([008](docs/decisions/008-level1-layout-mapping.md)) for KE, IESCO/LESCO AMI and older LESCO bills, and rules for net-metered and meter-change bills ([005](docs/decisions/005-net-metered-and-meter-change-bills.md)).
- **Level 2 interpretations written down** ([009](docs/decisions/009-level2-answers.md)), stated in each answer; answers are checked by guards (every number must come from the computed facts, no identifiers, English only), retried once, then fall back to the code-built draft.
- **Stateless web app** ([010](docs/decisions/010-web-app.md)): one streamed extraction request, questions answered from the extracted JSON, browser-side resizing for large photos, bring-your-own-key on the public URL.
- **Test-first for deterministic code** ([006](docs/decisions/006-testing-strategy.md)); extraction measured on golden files for the training bills and three net-metered research samples, never on the scored test bills.
- **Stack** ([002](docs/decisions/002-tech-stack.md)): Next.js + TypeScript; CSV generation is a local command because a full run exceeds serverless time limits. Branding follows [007](docs/decisions/007-branding.md).

## Known limitations

- A misread that still keeps the bill's arithmetic consistent can pass the checks (for example two tax lines misread in opposite directions that still add up to the printed total).
- On very poor photos, a value confirmed by the re-read can still be wrong; on one degraded training photo this happened in about 3 of 16 confirmations ([004](docs/decisions/004-verification.md)).
- Net-metered and meter-change bills report `null` readings by design, because a single previous/current reading pair doesn't exist ([005](docs/decisions/005-net-metered-and-meter-change-bills.md)). No such bill was in the test set, so this path was tested only on three research samples.
- Level 2 estimates (next month's units, monthly set-aside, same-units cost) use only the bill's own history and rates, as the rules require, and say so; they can't account for tariff changes.
- Free-form questions in the app are limited to what the tools and the bill cover; the model can still describe a computed fact loosely (seen once: a subtotal called the "biggest single charge").
- Only K-Electric, LESCO and IESCO layouts were designed for; other providers may extract partially.
- The public deployment needs the visitor's own OpenAI key, and a bill takes about 20–30 s to read and verify.
