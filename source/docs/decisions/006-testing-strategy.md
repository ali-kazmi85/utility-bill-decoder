# 006 — Testing strategy

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The scored outputs depend on two very different kinds of code:

- **Deterministic code:** Level 2 calculations, value normalisation, arithmetic checks, Level 1 projection and CSV writing. Its behaviour can be specified exactly, and a bug here is wrong on every bill.
- **Model calls:** extraction and answer phrasing. Output varies between runs and cannot be pinned by unit tests.

Since the architecture relies on code for every number ([001](001-architecture.md)), that code has to be right.

## Options considered

| Option | Assessment |
|---|---|
| No automated tests; check outputs by eye | Fastest at first; regressions go unnoticed; no way to compare prompt changes |
| TDD everywhere, including model calls | Unit tests on non-deterministic output are flaky or meaningless |
| **TDD for deterministic code + eval set for extraction + guards for phrasing** | Each layer gets the kind of test that suits it. **Chosen.** |

## Decision

### 1. Test-first for deterministic code (Vitest)

Tests are written before the implementation for:

- **Level 2 calculators:** averages, highest month, same month last year, summer vs winter, 3-month trend, forecast, monthly set-aside, late-payment surcharges, payment history.
  - Seed cases from the guide's KESC_0008 examples: taxes 569.62 of 3,430.24 ≈ 16.6%; months above 200 units = 2 (Jul 2025: 239, Aug 2025: 203).
  - Edge cases from [005](005-net-metered-and-meter-change-bills.md): negative history units and amounts; a month is unpaid only if its bill was positive and no payment was made; status codes passed through; fewer than 12 history months.
- **Normalisation:** `Rs. 19,964` → `19964`; `38209CR` → `-38209`; `22nd Sep 2026` → `2026-09-22`; `MAR 2026` → `2026-03`.
- **Arithmetic checks and reconciliation** ([004](004-verification.md)), including IESCO's current bill excluding the fuel adjustment. A failed check flags a field and never changes its value.
- **Level 1 projection:** every field present; numbers as numbers; readings `null` on multi-register or meter-change bills.
- **CSV I/O:** quotation marks doubled; one JSON object per line; template row order and columns preserved; no empty cells; UTF-8 round-trip.

### 2. Eval-driven development for extraction

- **Expected values (golden files)** for the 5 training bills and the 3 research samples (partial crops: only visible fields are labelled). Drafted from the images by the coding assistant and spot-checked by a person, especially the hard fields.
- **An eval command** runs extraction on the golden bills and reports accuracy per field and per bill, listing every mismatch. Results are saved so runs can be compared.
- **Every prompt or model change is measured** against the eval set before it is adopted, and notable results are recorded in the relevant decision record.
- **No hand-labelled answers for the 10 scored test bills.** Looking at their layouts to design the prompt is fine, but tuning against hand-read values would come close to the guide's "no hand-edited results" rule.

### 3. Guards on the phrasing step

Automated checks on every model-written answer:

- every number in the answer appears in the computed facts (catches invented numbers)
- no personal identifiers (patterns for CNIC, reference and consumer numbers)
- no empty answers: all 120 Level 2 answers present

A failing answer is regenerated once, then falls back to a plain template built from the facts.

### 4. Kept light

- **UI:** one end-to-end smoke test (upload → extracted details → question → answer); the rest is checked by hand and in the demo.
- **OpenAI calls:** unit tests use recorded responses, never the live API. Only the eval command calls the API.

## Consequences

- About an hour of extra work for the deterministic tests, plus the time to write and check golden files for 8 bills.
- Prompt and model choices are backed by measured results rather than impressions, which also supports the README's design-decisions section.
- With only 8 golden bills, a passing eval does not guarantee test-set accuracy. The verification layer ([004](004-verification.md)) remains the main safeguard on unseen layouts.
