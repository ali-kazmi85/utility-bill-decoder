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
