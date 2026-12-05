# 008 — Level 1 mapping per bill layout

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The guide's Level 1 rules were written around itemised bills (the KE example, KESC_0008).
A survey of the 10 scored test bills (layouts only, no values recorded) found four layouts:

| Layout | Test bills | Training / research examples |
|---|---|---|
| KE "Bill Calculation", one reading row | 3 | KESC_0008 |
| KE time-of-use (Energy Off Peak / Peak rows) | 1 | KESC_0004 (net-metered variant) |
| IESCO / LESCO AMI "Bill Charges Breakdown" | 5 (3 IESCO, 2 LESCO) | IESCO_0004, LESCO_0005, LESCO_0006, research LESCO 2026 |
| LESCO older "LESCO CHARGES / GOVT. CHARGES / TOTAL CHARGES" | 1 | research LESCO 2024 and IESCO 2025 (same family) |

No test bill shows net metering or a meter change. One IESCO test bill is a folded photo with handwritten notes on it.

The AMI layout prints no itemised charge lines. Its left column has Total Electricity Charges, Subsidies, Net Electricity Charges, Taxes (one combined figure) and Current Bill. The right column has Arrears, Installment, Adjustments, W.E Credit, Lock Open Credit and Total FPA. Grand Total = Current Bill + Total FPA + arrears.

## Options considered (AMI layout)

| Option | charges | total_charges | Assessment |
|---|---|---|---|
| **A. Left column only** | energy = Total Electricity Charges; subsidy = −Subsidies | Net Electricity Charges | Lines add up to the subtotal; subtotal + taxes = current bill. FPA sits in the right-hand column, outside the current bill. **Chosen.** |
| B. Left column + FPA | as A, plus fpa = Total FPA | Net Electricity Charges | FPA is a real charge, but the lines no longer add up to the printed subtotal |
| C. "Total" by name | as A | Total Electricity Charges | Takes the label literally; the subtotal ignores the subsidy line above it |

## Decision

- **AMI layout:** option A. `taxes: []` with the combined Taxes figure in `total_taxes`. `current_bill` = Current Bill; `payable_within_due_date` = Grand Total; `arrears` = Arrears (`39411 / 2` → amount only). Total FPA is kept internally (`fpa.amount`) for Level 2.
- **KE:** charges are the lines down to the "Electricity Charges" subtotal (Amount column only); taxes are the lines down to "Taxes and Duties"; `arrears` = Previous Dues. Lines after the current bill (Net Metering Benefit, Opening Balance, Outstanding Balance) are not charges.
- **KE net-metered bills with no "Amount Payable within Due Date" line:** use the Amount Due box (`Rs. 0`).
- **Older LESCO/IESCO layout:** charges from the LESCO/IESCO CHARGES section, taxes from GOVT. CHARGES down to its TOTAL ("… ON FPA" lines classified like their base tax); lines below that TOTAL are not taxes.
- **Time-of-use readings** (two "Energy" rows): readings `null`, following the "more than one register" rule in [005](005-net-metered-and-meter-change-bills.md).
- **Handwriting** on photographed bills is ignored; only printed values are copied.

All of this is written into `prompts/extract.md`, and the golden files follow it.

## Consequences

- If the answer key reads the AMI layout differently (option B or C), `charges` and/or `total_charges` are lost on up to 5 test bills; the other 16 fields are unaffected.
- The AMI-layout arithmetic check in [004](004-verification.md) is: energy − subsidy = Net Electricity Charges; Net + Taxes = Current Bill (±1 for rounding); Current Bill + Total FPA + Arrears = Grand Total.
