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
| M6 | **Level 2**: calculators, phrasing, guards, `level2.csv` | Sun 12:00 | ✅ |
| M7 | Web app | Sun 17:00 | ✅ |
| M8 | Public GitHub repo + Vercel deployment | Sun 19:00 | ✅ |
| M9 | Submission package: README, trajectory, demo, final checks | Sun 22:00 | 🟡 |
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
- [x] OpenAI client wrapper: retries with backoff, timeouts, clear errors (missing key, model error)
- [x] Fill the Commands section of `CLAUDE.md`
- [x] Commit

## M2 — Core domain (test-first, record 006) ✅

- [x] Zod schemas: internal extraction schema (Level 1 fields + history, registers, net-metering indicators, meter change, FPA month); exact Level 1 output schema
- [x] Normalisation: amounts (`Rs.`, commas, `CR`), dates, bill month
- [x] Level 1 projection: all fields present, numbers as numbers, readings `null` for multi-register or meter-change bills
- [x] CSV read/write: template order kept, quotes doubled, one-line JSON, UTF-8, no empty cells
- [x] Commit

## M3 — Extraction v1 + eval set ✅

- [x] Survey test-bill **layouts only** (no values recorded): count of net-metered and meter-change bills, providers, image quality (record 008)
- [x] Extraction prompt (`prompts/extract.md`) with every guide rule and all observed layouts (KE, LESCO old/new, IESCO, net-metered)
- [x] Extraction call: image preprocessing, strict structured output, normalisation
- [x] Golden files for the 5 training bills + 3 research samples (drafted by Claude)
- [x] 🧑 Spot-check the golden files, especially hard fields (listed in each file's `notes`)
- [x] Eval command: per-field and per-bill accuracy, mismatches listed, results saved
- [x] First eval run; re-run the model comparison with the full prompt and update record 003 if needed
- [x] Commit

## M4 — Verification (record 004) ✅

- [x] Arithmetic checks, including provider-specific current-bill rules
- [x] Image enhancement (deskew, sharpen, upscale) for the second read
- [x] Second read with the verification model; field-by-field comparison
- [x] Reconciliation: check-passing value → zoomed-crop re-read → `null`
- [x] Confidence and disagreement log stored with each result
- [x] Eval run: measure the gain over M3
- [x] Commit

## M5 — Level 1 CSV ✅

- [x] `generate` command: folder of bills + templates → `output/level1.csv` (and cached extractions for Level 2)
- [x] Validate the output: 10 rows, order, valid JSON, every field present
- [x] Review the disagreement log for the test run; fix systematic prompt issues (re-measure on the eval set, not on the test bills)
- [x] Commit `output/level1.csv`

## M6 — Level 2 ✅

- [x] Calculators for Q1–Q12, test-first, seeded with the guide's KESC_0008 examples and the net-metering edge cases
- [x] Facts → phrasing prompt (`prompts/answer.md`); answers say when they are estimates and when information isn't available
- [x] Guards: numbers ⊆ facts, no personal identifiers, no empty answers; regenerate once, then template fallback
- [x] Extend `generate` to write `output/level2.csv` (120 rows)
- [x] Read a sample of answers across providers for tone and correctness
- [x] Commit `output/level2.csv`

## M7 — Web app ✅

- [x] Upload: file picker or drag-and-drop, browser-side resize, image preview
- [x] Extraction API route (configured max duration); first read shown, verification filled in after
- [x] Details view: summary amounts, dates, readings, charges and taxes tables, low-confidence markers, net-metering registers
- [x] Ask a question: free-form Q&A with code-backed tools; the 12 standard questions as quick prompts
- [x] Errors: unreadable image, missing API key, model error, oversized file
- [x] "Generate CSVs" documented as a command on the page (no button: record 010)
- [x] Two-tone `<Icon>` component from the skill's glyph set (concept map in `brand.md` §3.4); no Lucide glyphs were needed
- [x] Brand check on every view (`brand.md` §7)
  - 375 px verified in a 375 px iframe: no horizontal overflow, stats in two columns, tables fit.
- [x] Smoke test: upload → details → question → answer
- [x] Commit

## M8 — Publish ✅

- [x] Pre-publish audit of the full history: no bill images, `.env`, `context/` files or real identifiers
- [x] Bring your own key: no OpenAI key on Vercel; the page asks visitors for theirs (record 010 §9)
- [x] 🧑 Create a **public** GitHub repo; push (github.com/ali-kazmi85/utility-bill-decoder)
- [x] 🧑 Vercel login / project link (`source/`, linked via CLI; `.vercelignore` keeps `.env` out)
- [x] Deploy (no `OPENAI_API_KEY`); test with a training bill on the public URL
- [x] Add the URL to the README (stub; full README in M9)

## M9 — Submission

- [x] `source/README.md`: runtime (Node 24), exact commands (install, dev, generate, test, eval), AI usage (models, APIs, coding tools; "none" where unused), design decisions and limitations (link records)
- [x] Trajectory: export Claude Code session transcripts to `source/docs/trajectory/`; prompts are in `source/prompts/`
  - Transcripts live in `~/.claude/projects/-Users-alikazmi-code-app-challenge-01/*.jsonl`. The planning session (M0) is `9ae3ed56-90c0-4cb1-8453-67b5a98a56c2.jsonl`; include every session since.
  - Strip personal data before committing: the research-sample discussion and any unredacted bill content.
  - Planning-phase API scripts are already in `source/docs/trajectory/model-comparison/`.
- [x] Submission layout check: `output/`, `source/`, `demo/` (`demo/` added with the video)
- [x] Fresh clone → follow the README exactly → app starts, `generate` reproduces both CSVs
- [x] Final checklist from the guide (section 9.1), except the demo and submission (🧑)
- [x] Record the demo (≤ 3 min): start app, upload, details, questions, generate CSVs. Scripted by Claude (Playwright + ffmpeg), 2:26; 🧑 to watch and approve
- [ ] 🧑 Submit on the portal before 23:59 PKT

## Stretch (only after M9 is safe)

- [x] Consumption-history chart (record 010 §11)
- [ ] Plain-English explanation of each line item (Urdu option)
- [ ] Compare two bills side by side
- [x] Mobile layout pass (record 010 §10)

## Progress log

Newest first. One line per notable event: milestone done, eval result, decision change, blocker.

- **Sat 20:20**: Chart pushed and redeployed (`vercel deploy --prod` from `source/`); production alias serves the new CSS (chart styles present), page and `/api/status` 200.
- **Sat 20:15**: Stretch: consumption-history chart (record 010 §11). Units with a Billed (PKR) toggle when most months print amounts; bill month added from its printed units; average = Q6 window; gaps and negative months handled. `lib/web/history-chart.ts` test-first (12 tests), hand-written SVG in `HistoryChart.tsx`, replaces the table's inline bars. Checked at 1280/375 px on KESC_0008 and the IESCO/net-metered fixtures. 332 tests, typecheck, lint clean.
- **Sat 20:01**: Mobile pass pushed and redeployed (`vercel deploy --prod` from `source/`); production alias serves the new CSS, `/api/status` 200.
- **Sat 19:55**: Stretch: mobile layout pass (record 010 §10). Checked at 375/320 px with Playwright and a replayed KESC_0008 extraction: no sideways overflow. Fixed: quick-question answers landed ~1,300 px below the tap (thread now under the input, list after it, scroll to the newest answer); full-size bill now full-screen and pannable at 1,100 px; Kind column folds under the line name at ≤ 520 px; shorter placeholder, 44 px touch targets. Desktop rechecked. 320 tests, typecheck, lint clean.
- **Sat 21:10**: Pushed and redeployed (`vercel deploy --prod` from `source/`; production alias unchanged). Live check with a visitor key: KESC_0008 verified in 24 s with the expected values; the free-form taxes answer gives the total, each line's amount and 16.61% (chat prompt v2 live).
- **Sat 20:40**: Cost per bill about $0.13 (astra about 78%). Measured the OpenAI Decisions API (`gpt-6-luna`) as a check that could skip the second read: 8 golden bills × clean/mild/harsh, with planted one-digit and swapped-digit errors (`npm run decisions-probe`, $0.04 in total). Clean images: 94% of correct values pass, 4/8 bills would skip astra, but 2–5% of planted errors are accepted at p = 1.0 (including meter readings). Rejected (record 011); experiment code kept, README lists luna as experiment-only. `degradeImage` moved to `lib/image.ts`.
- **Sat 20:10**: Demo recorded to `demo/demo.mp4` (2:26, 1280×800): Playwright drives the real production build on :3001 with live calls (KESC_0008 upload, verified in ~19 s, details, 1 standard + 2 free-form questions); terminal scenes replay real captured output of `npm run build`, `next start` and `npm run generate` (KESC_0005 re-read live after its cache entry was removed: review now clean; CSVs unchanged, 120 answers cached).
- **Sat 19:55**: Demo recording found a thin free-form answer ("How much of my bill is taxes?" without line amounts, unlike the guide's example). `prompts/chat.md` v2 adds "be specific"; measured on 6 questions about KESC_0008 ×2 (record 010). App only; CSVs unaffected.
- **Sat 19:30**: Readings check made time-of-use aware: with several registers it now checks that the readings give one row's units and that the rows add up to the printed units (it had flagged KESC_0005's off-peak readings against the 286-unit total). Test-first, 311 tests. CSVs unchanged; the cached KESC_0005 review still shows the old flag until that bill is read again.
- **Sat 19:10**: Reviewed the two `null` Level 1 fields on test bills. LESCO_0008 `arrears`: cell blank and current bill + FPA = payable, so `null` is right. KESC_0005 readings: a time-of-use bill printing two clear rows; user chose the off-peak row (records 005, 008 amended). `readingPair` in `lib/level1.ts` (test-first, 306 tests) plus an app caption. The cached Level 1 doesn't pick up projection changes, so KESC_0005 was re-read with `--only KESC_0005 --fresh`: Level 1 changed in exactly those 2 fields. `--fresh` also re-phrased all 120 Level 2 answers (same facts, all passed guards first time).
- **Sat 18:50**: Trajectory README now opens with "How we worked" and 15 linked highlights (anchors placed by the export from snippets in `sessions.json`); all times in PKT.
- **Sat 18:30**: Fresh clone check: `npm ci`, 303 tests, build, `npm start` (page 200) all fine; full live `generate` from the clone gave both CSVs valid, Level 1 identical to `output/level1.csv` (0 field diffs), Level 2 with the same computed facts but different wording (6/120 answers identical word for word; the phrasing model is not deterministic). Committed `output/` kept. Guide §9.1 checked; left: demo video and portal submission (🧑), push to GitHub.
- **Sat 18:05**: M9 started. Full README (runtime, setup, app and generate commands, AI usage, decisions, limitations). Trajectory: `npm run trajectory` (`scripts/export-trajectory.ts`) writes 10 redacted session files, `prompts.md` and an index to `source/docs/trajectory/`; redaction list for the unredacted research sample kept in git-ignored `context/`; the API-key-check session is excluded. 303 tests, typecheck, lint, CSV validation clean.
- **Sat 16:50**: M8 done. Public repo pushed; deployed with `vercel deploy --prod` from `source/` to https://utility-bill-decoder-seven.vercel.app (no env vars). On the public URL: status says a key is needed, missing key refused, KESC_0008 verified in 22 s with a visitor key, Q1 answered. Redeploy with `vercel deploy --prod` from `source/` (no Git integration: the app's root is `source/`). Next: M9.
- **Sat 16:35**: M8 started. Full-history audit clean. Bring-your-own-key chosen over rate limiting (record 010 §9): `/api/status`, key panel, `x-openai-key` header, `withApiKey` (AsyncLocalStorage) so the pipeline is unchanged; server key wins when set. Tested with `next start` and no server key (errors, real LESCO_0006 extraction, both question paths, no key in logs). 303 tests pass; build clean. Seen, not fixed: a free-form answer called the "Total Electricity Charges" subtotal the "biggest single charge".
- **Sat 16:20**: UI review pass (record 010 §2, §7): answer-first header ("Pay PKR X by date"), header shrinks after upload, real progress stages instead of the first-read view (both reads finish within a second of each other), "How your bill adds up" bar + written sum (`lib/web/breakdown.ts`, test-first), quick questions under the answer, history hides empty columns and explains KE's 3-month amounts, dates/readings collapsed, full-size bill view, credits worded as credits, CSV note moved to the footer. Checked on KESC_0008 and LESCO_0006, desktop and 375 px. Sample-bill button not added (redistribution of training bills unconfirmed).
- **Sat 15:55**: M7 done (record 010). `/api/extract` streams first read then verified result (NDJSON, `maxDuration` 300); `/api/ask` runs standard questions through the Level 2 path and free-form ones through `ANSWER_MODEL` + code tools (`standard_question`, `calculate`) with the Level 2 guards (`prompts/chat.md` v1). Browser resize >3,200 px / >3 MB; errors mapped to plain messages (missing key, unreadable, not a bill, too large, unsupported). Details view with low-confidence markers and flags, charges/taxes/registers/history tables; brand `<Icon>` (all glyphs from the brand set; Lucide not needed). Smoke test on LESCO_0006 and KESC_0008: ~21 s per bill, answers correct; 375 px checked. Found: model rounded/ratio'd shares → added `percent_of`. 287 tests pass; build clean. Next: M8.
- **Sat 15:00**: M6 done. Interpretations agreed with the user and recorded in record 009 (12 months before the bill month; Q9 = bill month + 2 before; Q10 = 12-month average + same month last year; Q11 KE = cost per unit × average units; Q12 = this bill's month). `lib/level2/`: calculators (facts + deterministic draft), guards (numbers ⊆ facts, identifiers, English), phrasing with `prompts/answer.md` v2, retry once then draft fallback. `generate` writes `output/level2.csv` (120 rows, validated); answers cached in `.cache/generate/answers/`; `--draft-only` runs without the model. 120/120 model answers passed guards first time. Found and handled: IESCO history amounts include carried-forward unpaid bills (Q8/Q11). Next: M7.
- **Sat 14:36**: M5 done. `npm run generate` (`scripts/generate.ts`, helpers in `lib/generate.ts`): template + bills folder → verified pipeline per bill → `output/level1.csv`, validated after writing; extractions cached in `source/.cache/generate/` (keyed by image hash, prompt versions, models) for Level 2; review saved to `review.json`. Test run: 10/10 bills verified, no Level 1 disputes; two independent runs gave identical Level 1 output. Systematic issue found: the readings check failed on all 3 IESCO bills (AMI meters print decimal readings, whole units) → check now accepts the difference rounded up or down when readings are fractional (record 004). IESCO_0002 history cells (low-res photo) disagree between reads and are settled by re-read: watch in M6. 198 tests pass. Next: M6.
- **Sat 14:23**: M4 done. `lib/checks.ts` (7 checks, layout-aware, no false failures on the 8 eval bills), `enhanceImage` (deskew/contrast/sharpen/upscale), second read in parallel (~20 s/bill), `lib/reconcile.ts` (check → targeted re-read with zoomed quadrant crops → `null`), extended to history/FPA/net-metering values for Level 2; `prompts/reread.md` v1. Eval `--verify`: clean 128/128 Level 1, all values 319 → **322/322**; mild-degraded 116 → 117 Level 1, 241 → 255 all values; no correct Level 1 value turned wrong. Known limits in record 004. 184 tests pass. Next: M5 `generate`.

- **Sat 14:09**: Golden files spot-checked by the user; values confirmed. Next: M4 in a fresh session.
- **Sat 13:57**: M3 done. Test set: 4 KE (1 time-of-use), 5 IESCO/LESCO AMI layout (1 folded photo with handwriting), 1 older LESCO; no net-metered or meter-change bills. AMI mapping chosen (record 008). Prompt v1 + `npm run eval`: 128/128 Level 1 fields on 8 golden bills for sol, astra and terra; only history cells on the low-res IESCO_0004 photo differ (record 003). `high` detail kept. Golden spot-check pending (🧑).
- **Sat 13:41**: M2 done. `lib/schema.ts` (raw model output as printed text → normalised `Bill` → `Level1`), `lib/normalise.ts`, `lib/bill.ts` (skip 0/blank lines, subsidies negative, history tables merged by month), `lib/level1.ts`, `lib/csv.ts` (fill + validate from templates). 124 tests pass; real templates fill and validate (10/120 rows). Raw-as-text choice noted in record 001.
- **Sat 13:32**: M1 done. Next.js 16.5 + React 19.3 in `source/`; exact pins: openai 7.71, zod 4.6, sharp 0.35, csv-parse/csv-stringify, vitest 5.1, tsx. OpenAI wrapper (`lib/openai.ts`: SDK retries ×4, 120 s timeout, `ModelError` kinds) with 12 passing tests. Brand theme in `app/globals.css`. Typecheck, lint, build clean.
- **Sat 13:35**: Branding decided (record 007, `source/docs/brand.md`). Logos copied to `source/public/brand/`. Theme tasks added to M1 and M7.
- **Sat 13:25**: Planning session closed. Model-comparison scripts saved to `source/docs/trajectory/model-comparison/`. Next: M1 in a fresh session.
- **Sat 13:17**: M0 done. Plan written.
