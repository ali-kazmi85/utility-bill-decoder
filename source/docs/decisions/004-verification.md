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

**A failed check never changes a value by itself.** It only triggers a closer look. Some checks fail legitimately: on bills with a meter change, readings do not reconcile with billed units.

## Consequences

- Roughly twice the extraction calls and latency. The web app shows the first read immediately and fills in verification as it completes.
- Where time is short, the second read can be limited to fields that fail a check plus the highest-value fields (payable amounts, units, current bill).
- The disagreement log doubles as evidence for prompt improvements.

## Implementation (M4, 2026-12-05)

| Step | Code | Notes |
|---|---|---|
| Arithmetic checks | `lib/checks.ts` | 7 checks: charge lines → total, tax lines → total, current bill, payable within, payable after (highest late amount = payable + highest surcharge), readings → units, dates in order. ±1 tolerance (bills round printed totals). Layout detected from the extraction (KE / AMI / older, record 008). Older layout accepts current bill = charges + taxes − FPA (IESCO 2025 sample). KE net-metered bills skip the payable check. Calibrated on all 8 eval bills: no false failures. Readings → units: when readings are printed with decimals (AMI meters, e.g. 5949.08 → 6625.57 for 676 units), units may be the difference rounded up or down; whole-number readings must match exactly (found on the M5 test run: all 3 IESCO bills had false failures). Time-of-use bills (several registers; Level 1 readings are the off-peak row, record 008): the readings must give one register's units and the registers must add up to the printed units (M9). |
| Enhanced image | `lib/image.ts` `enhanceImage` | Deskew by projection profile (recovers ±2–3.5° tilts on real bills to 0.1°; all current bills are already straight), contrast stretch, sharpen, upscale to ≥ 2,400 px. |
| Second read | `lib/verify.ts` | Verification model on the enhanced image, **in parallel** with the first read, so latency stays ~20 s per bill. If one read fails, the other is used unverified (medium confidence) instead of failing the bill. |
| Comparison and resolution | `lib/reconcile.ts` | Pure function with an injected re-reader (unit-tested without the API). Per disputed field: the value whose checks pass while the other's fail → else targeted re-read → else `null`. Lists can't be `null`: the first read is kept, low confidence. |
| Targeted re-read | `lib/reread.ts`, `prompts/reread.md` | The bills have no coordinates, so "zoomed crop" = the whole page plus four enlarged, overlapping quadrant crops, with one narrow question per disputed field listing both reads as hints. One call per bill for all disputes. Uses the extraction model on the **original** image (the second read already used the enhanced copy). |
| Beyond Level 1 | `lib/reconcile.ts` | History cells, FPA amount and month, and the net-metering flag feed Level 2 but have no checks, so disagreements go straight to the same re-read call: match → value, else `null` (net-metering flag: first read kept, flagged). |
| Log | `VerifiedExtraction` | Both reads, every field's outcome (`agreed`, `check`, `reread`, `null`, `kept_first`), confidence (`high`, `medium`, `low`), notes, checks for each read and the final result, re-read calls with answers. An agreed value that fails a check keeps its value but drops to medium confidence. |

## Results (M4)

`npm run eval -- --verify [--degrade mild|harsh]` on the 8 eval bills. Degraded runs use deterministic "bad phone photo" copies (mild: 65% size, light blur, 1° tilt, JPEG q55; harsh: 45%, more blur, 1.5°, q35), because the clean bills don't stress the pipeline.

| Images | Level 1, first read | Level 1, verified | All values, first read | All values, verified |
|---|---|---|---|---|
| Clean | 128/128 | 128/128 | 319/322 | **322/322** |
| Mild degradation, re-read on enhanced | 116/128 | 117/128 | 241/322 | 251/322 |
| Mild degradation, re-read on original (default) | 116/128 | 117/128 | 241/322 | 255/322 |
| Harsh degradation | 78/128 | 82/128 | — | 160/322 |

Findings:

- On clean bills both reads agree on every Level 1 value; the gain is in history cells (IESCO_0004's three misread cells all fixed by re-read), which Level 2 relies on.
- Verification never turned a correct Level 1 value wrong in these runs. Most gains are fields one read left `null` that the re-read confirmed, and value-vs-value disputes (tariff case, a due date, a late amount by check).
- Under harsh degradation both models mostly return `null` instead of guessing, which is the intended behaviour.
- **Known limits.** (1) A misread that keeps the arithmetic consistent passes the checks: on harsh KESC_0008, tax lines 29.47 + 520.15 still sum to the printed 569.62. (2) A value-vs-`null` dispute confirmed by the re-read can still be wrong on a very poor photo: on mild-degraded IESCO_0004, readings 8301/8459 (true 9301/9459) were consistent with the printed units. Across runs such confirmations were right about 13 times and wrong 3 times, all on that one photo, so the rule stays.
