# 011 — Decisions API as a cheap check before the second read

- **Status:** Rejected (measured, not adopted)
- **Date:** 2026-12-05 (M9)

## Context

Every bill gets two full reads ([004](004-verification.md)). The second read (`gpt-6.2-astra`) is about 78% of the cost of reading a bill: about $0.10 of $0.13 at the standard prices on OpenAI's pricing page (sol $2/$10, astra $8/$40 per 1M input/output tokens). On the public app, visitors pay that with their own key.

The OpenAI **Decisions API** (`POST /v1/decisions`, generally available since 22 October 2026, model `gpt-6-luna` only) answers up to 400 typed questions about text, images or JSON. A `predicate` question returns the probability that a statement is true. Input costs $0.10 per 1M tokens and output is not charged. It cannot extract values: OpenAI's guide sends extraction to Structured Outputs.

**Idea:** after the first read, turn each Level 1 value into a statement ("This month's current bill is 3,430.24") and ask the Decisions API whether the image supports it. If every statement passes, skip the second read. Otherwise run it as today.

## Method

`npm run decisions-probe` (`scripts/decisions-probe.ts`, `lib/decide.ts`, prompt `prompts/decide.md` v1):

- The 8 golden bills (5 training, 3 net-metered research samples), clean and with the eval's `mild` and `harsh` degraded copies.
- Each known Level 1 value stated three ways: **correct**; **digit**, one digit changed (8819 → 8919; dates: day ±1); and **swap**, two adjacent digits swapped (8970 → 8907; dates: month ±1). Single-digit misreads are the kind actually seen (record 004: 8301 for 9301 on a degraded photo).
- Correct and planted statements go in separate requests, so the model never sees both versions of a value. 123 statements per set.
- Charge and tax lines are stated by amount only, because golden files don't keep printed labels.

## Results

`evals/results/2026-12-05-14-03_decisions-probe_high.json` and `…14-04_decisions-probe_original.json`. Rates at threshold p ≥ 0.9:

| Image | Detail | Correct values pass | Bills where all pass (second read skipped) | Digit errors caught | Swap errors caught |
|---|---|---|---|---|---|
| clean | high | 93% | 2/8 | 98% | 91% |
| clean | original | 94% | 4/8 | 98% | 95% |
| mild | high/original | 73% | 1/8 | 98% | 94% |
| harsh | high | 28% | 0/8 | 100% | 98% |

- **Errors get through with full confidence.** Planted errors accepted at p = 1.0 include meter readings (KESC_0008 8819 → 8919, 8970 → 8907), the taxes total and a date. These are the misreads the second read exists to catch, including the ones the arithmetic checks miss.
- **Savings only on clean scans.** At most half the clean bills would skip the second read; on phone-quality photos almost none would.
- **Fast and cheap:** median 0.6 s per request, $0.023 for all 72 requests (about $0.0003 per bill check).
- **Caveat:** a planted value can match another number printed on the bill, which inflates the slip-through rate somewhat. The amount-only line statements also make correct lines harder to confirm than they would be with printed labels. Neither changes the conclusion.

## Decision

**Not adopted.** Keep both full reads for every bill, for both `generate` and the app. The gate would save about $0.05 per clean bill and almost nothing on photos, while letting through 2–5% of single-digit misreads with p = 1.0. Accuracy is what's scored, and a confidently wrong "yes" is worse than paying for the second read.

## Consequences

- `lib/decide.ts`, `scripts/decisions-probe.ts` and `prompts/decide.md` stay as the record of the experiment. They are not called by the pipeline or the app.
- The README lists `gpt-6-luna` (Decisions API) as used in this experiment only.
- It could be revisited if the model improves, or as a different kind of check: whole-bill questions such as "is this an electricity bill?" or "is this a net-metered connection?", rather than confirming individual digits.
