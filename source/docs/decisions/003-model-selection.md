# 003 — Model selection

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

Only OpenAI models are available. The account lists about 100 models, including families released after the coding assistant's training data (`gpt-6.x` sol/terra/luna/astra, September–November 2026).
Model capability claims could not be taken from memory, so candidates were tested on the training bills.

## Method

Two quick comparisons, run with the OpenAI Responses API, images sent at `detail: high`:

1. **KESC_0008** (the guide's worked example) with 6 known values: current bill, total taxes, GST, electricity duty, municipal tax, units, plus two history months (Jul 2025 = 239, Aug 2025 = 203).
2. **All 5 training bills**, 13 Level 1 fields each (65 values). Without an answer key, each model was scored by agreement with the majority and by two arithmetic checks per bill (current − previous reading = units; tax lines sum to the tax total). Disputed values were then checked by hand against the images.

The quick test prompt did not include all of the guide's rules, so some disagreements were prompt gaps, not misreads (see Findings).

## Results

Test 1: every model that finished got 6/6 values and both history months right, except `gpt-5.4-nano`, which returned numbers as strings with commas.

Test 2:

| Model | Agreement with majority (of 65) | Arithmetic checks (of 10) | Typical latency | Misreads confirmed by hand |
|---|---|---|---|---|
| **gpt-6.2-sol** | 62 | 10 | ~9 s | none |
| **gpt-6.2-astra** | 65 | 9 | ~11 s | none |
| gpt-6.1-terra | 65 | 9 | ~12 s | none |
| gpt-6-luna | 62 | 9 | ~13 s | sanctioned load `14` (correct: `1`); arrears `39411.72` (correct: `39411`) |
| gpt-5.5 | 61 | 10 | ~23 s | changed tariff case (`A-1a(01)`) |
| gpt-5.4-mini | 46 | 4 | ~6 s | wrong previous reading; wrong sign on payable; `+` inserted in tariff; one dropped connection |
| gpt-5.4-nano | n/a | n/a | n/a | numbers returned as strings with commas |

## Findings

- `gpt-6.2-sol`'s lower agreement score comes from returning `null` for the readings on the multi-register net-metered bill (KESC_0004), arguably correct (see [005](005-net-metered-and-meter-change-bills.md)), and from writing `0.0` instead of `0`.
- Most disagreements on payable-after-due-date (KESC_0008: 3574 vs **3716**; LESCO_0006: 45088 vs **45263**) came from the test prompt omitting the guide's "use the highest late amount" rule. The production prompt states every rule.
- Five bills is a small sample. The comparison will be re-run with the full prompt and the extra test bills.

## Re-run with the full prompt (M3, 2026-12-05)

The eval command (`npm run eval`) ran the production prompt (`prompts/extract.md` v1, strict structured outputs) on 8 golden bills: the 5 training bills and 3 net-metered research samples. Scored values: 128 Level 1 fields, plus net-metering flag, FPA month and history cells (322 in total). Results are in `evals/results/`.

| Model | Image detail | Level 1 (of 128) | All values (of 322) | Avg latency | Misses |
|---|---|---|---|---|---|
| gpt-6.2-sol (run 1) | high | 128 | 321* | 19.5 s | one history cell |
| gpt-6.2-sol (run 2) | high | 128 | 321 | 19.1 s | IESCO_0004 Feb 26 units 116 → 118 (low-resolution photo) |
| gpt-6.2-sol | original | 128 | 319* | 18.5 s | two history cells on IESCO_0004 |
| gpt-6.2-astra | high | 128 | **322** | 17.5 s | none |
| gpt-6.1-terra | high | 128 | 321 | 22.0 s | IESCO_0004 FPA month `null` |

\* Run before an ambiguous golden cell (LESCO_0005 Jul 25 units, overlapping the table header) was removed; out of 324.

Findings:

- With the full prompt, every model gets every Level 1 field right on the eval set, including the net-metered and meter-change samples. The eval set no longer separates the models on Level 1; the remaining differences are history cells on the smallest, blurriest photo.
- `original` detail gave no gain over `high` and slightly more history misreads, so `high` stays the default.
- The decision below is unchanged. Astra's clean run supports its role as the second reader in [004](004-verification.md).

## Decision

| Role | Model | Reason |
|---|---|---|
| Extraction | `gpt-6.2-sol` | No misreads; passed all arithmetic checks; fastest strong model; declined to guess on an ambiguous bill |
| Verification (second read) | `gpt-6.2-astra` | Equally accurate; a different variant, so its errors are less likely to match the extractor's |
| Answer phrasing | `gpt-5.4-mini` | Only words facts that code has already computed; fast and cheap |
| Free-form questions with tool calls (UI) | `gpt-6.2-sol` | Needs reliable tool use |

`gpt-6.1-terra` is the fallback for verification.

## Consequences

- All model names are configured through environment variables, so a model can be swapped without code changes.
- Prices for the newest models were not available from the API. Usage is about 3,000 input tokens per bill read, so the cost of 10 test bills × 2 reads is small whichever model is used.
- API calls need retries with backoff (a connection reset was seen during testing).
- Numbers are normalised in code (commas, `CR` suffixes) even with strict schemas, as a safety net.
