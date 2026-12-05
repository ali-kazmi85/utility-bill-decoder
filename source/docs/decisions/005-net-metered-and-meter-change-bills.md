# 005 — Net-metered bills and meter changes

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The Level 1 schema has a single `previous_reading`, `current_reading` and `units_consumed`.
Net-metered (solar) bills and bills with a meter replacement do not fit that shape.
Question 1 of Level 2 asks every bill whether it is net-metered, which suggests the test set includes some.

The guide does not cover these cases. Online research found no official bill-reading guide from K-Electric, LESCO, IESCO or NEPRA, only secondary sites that conflict. Several report a 2026 switch from net metering to net billing (exports credited at a lower rate). The evidence below comes from the bills themselves.

## Evidence

| Bill | Layout | What it shows |
|---|---|---|
| KESC_0004 (training, 2026) | 4 labelled rows: Energy Off Peak, Energy Peak, Import Energy Off Peak, Import Energy Peak | Billed units 901 = Energy Off Peak 760.44 + Energy Peak 140.50 (matches the "Variable Off Peak / Peak" charge lines). The "Import Energy" rows are most likely the solar export, named from KE's side. Credit shown as a "Net Metering Benefit" line. Customer type `NM`. |
| LESCO sample (2024) | Meter table IMP (O), IMP (P), EXP (O), EXP (P); plus an "IMPORT/EXPORT/NET (KWH)" block | "UNITS CONSUMED 917" = net import (off-peak 1609 − 1200 = 409; peak 508 − 0 = 508), and the bill calculation charges exactly 409 and 508 units. No export credit line; exports simply offset imports. Meter-table imports differ from billed imports and previous readings are 0, with "MCO" (meter change) printed. Text "NET METERING CONNECTION". |
| LESCO sample (2026) | 4 **unlabelled** meter rows | Only "NET METERING CONNECTION" identifies it. Bill history units are **negative** in export months (for example −812). Bill history amounts are negative and the payment column is blank all year because the account is in credit. |
| IESCO sample (2025) | Meter table with two meter numbers, old meter "REPLACED", MCO date printed; "BILL CALCULATION" block with Export / Import / Net (kWh) by off-peak and peak, plus "Remaining kWh" carried forward | Off-peak net −1,223, so "UNITS CONSUMED" and "COST OF ELECTRICITY" are **blank**. History units are all positive (surplus carried forward rather than shown as negative). "NET METERING CONNECTION" in the header. |

The three external samples were found online, are stored locally only (not committed), and are used as extra development test cases.

## Options considered for readings

| Option | Assessment |
|---|---|
| **`null` for both readings** | Follows "Don't guess" and "a correct null is scored as correct"; no single printed reading exists. **Chosen.** |
| First "Energy"/import row | A printed value, but covers only part of the usage (KESC_0004: 760 of 901 units); could be scored as a wrong value |
| Sum of rows | A calculation; the guide says "Extract values as printed. Don't recalculate." Rejected |

## Decision

**Level 1 output**

- `previous_reading` / `current_reading` are **`null`** when the bill is net-metered, has an export or net register, **or** shows a meter change (MCO date, "REPLACED" status).
  - **Amended 2026-12-05 (M9):** a time-of-use bill that is not net-metered (several registers, all import, no meter change) gets the **off-peak row** as printed. See [008](008-level1-layout-mapping.md).
- `units_consumed` is the **printed** units figure: LESCO/IESCO "UNITS CONSUMED", KE "Current Month … units". It is **`null` if blank** and is never calculated from readings or registers.

**Internal fields (not in `level1.csv`)**

- **Meter registers:** a list of `{direction: import | export | net, band: off_peak | peak | total, previous, present, units, source, inferred}`. Prefer an explicitly labelled block (IESCO "Bill Calculation", LESCO "IMPORT/EXPORT (KWH)"). Fall back to the meter table, setting `inferred: true` when labels are missing and direction comes from row order.
- **`net_metered` indicator** with the evidence found: "NET METERING CONNECTION" text, KE customer type `NM`, a "Net Metering Benefit" line, export registers, negative history months.
- **Meter change** indicator and MCO date.
- **Carried-forward units** (IESCO "Remaining kWh"), when printed.
- **FPA month** (KE "FCA :Feb-26", IESCO "Fuel Price Adjustment for Mar-25"), for question 3.

**Level 2 calculations**

- History units and billed amounts may be **negative**; history entries may carry status codes (for example IESCO "SS"), passed through rather than interpreted.
- On net-metered bills, usage answers state that the figures are billed or net units, not total household consumption. Solar power used directly in the home never reaches the bill.
- Question 8 (payments): a month counts as unpaid only if its billed amount was **positive** and no payment was made. A zero or negative bill means nothing was due.
- Question 12 (estimate): on net-metered bills, say the amount depends heavily on solar export and cannot be estimated reliably from usage alone; give the estimate with that caveat if the bill supports one.
- Seasonal and trend answers (Q7, Q9) explain that solar export can reverse the usual pattern.

## Consequences

- Readings will be `null` on these bills. If the answer key expects a specific row, those two fields are lost, accepted as the lower-risk choice.
- The extraction prompt must describe all observed layouts, including unlabelled LESCO rows and IESCO's import/export block.
- The "readings = units" arithmetic check is skipped for multi-register and meter-change bills.
