# 009 — Level 2 answers: interpretations, facts and phrasing

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

Every test bill gets the same 12 questions (`context/test/csv/level2.csv`). Answers are judged on correct numbers, grounding in the bill, labelled estimates and stated interpretations (guide §6.1).
Several questions have more than one reasonable reading, and the bills differ in what history they print:

| Layout | History printed |
|---|---|
| IESCO / LESCO (AMI and older) | The **12 months before** the bill month: units, billed amount, payment, status code |
| KE | **13 months** of units **including** the bill month; billed amount and payment for **only the 3 months** before the bill month |

Older LESCO prints a fuel adjustment charge line **and** a "TOTAL FPA" that includes the taxes on it (for example 193.60 and 231.50). On IESCO and both LESCO layouts the FPA is not in the current bill; it is added to the amount payable.

## Options and choices

Options were compared with the user on 2026-12-05; the recommended option was chosen in each case.

| Question | Options considered | Chosen |
|---|---|---|
| "Last 12 months" window (Q2, Q6, Q7, Q8, Q10, Q11) | (a) the 12 months before the bill month; (b) the 12 most recent including the bill month | **(a)**, and say whether including the bill month changes the answer, as the guide's own example does |
| Q9 "last 3 months" | (a) bill month + the 2 before it; (b) the 3 history months before the bill month | **(a)** |
| Q10 forecast | (a) 12-month average with last year's same month as a seasonal cross-check; (b) least-squares trend; (c) same month last year | **(a)**: simple and checkable; a straight line overshoots when the window ends on a summer peak |
| Q11 monthly set-aside, KE (3 amounts printed) | (a) average cost per unit from the months with both units and amount (incl. this bill) × 12-month average units; (b) average of the printed amounts only; (c) both | **(a)**, labelled as an estimate; IESCO/LESCO use the average of the 12 printed billed amounts |
| Q12 "same units as last month" | (a) this bill's month; (b) the month before the bill; (c) both | **(a)**: this month's own charges (current bill, plus the FPA where it is billed separately), arrears excluded |

## Decision

1. **Calculators** (`lib/level2/calculators.ts`): one pure function per question, `Bill → Facts`. Facts hold every number the answer may use, **already rounded for display** (units averages and percentages to 1 decimal, money to 2 decimals, estimates to whole units/rupees), the interpretation used, caveats (estimate, net metering, missing data) and a deterministic **draft answer** in plain English.
2. **Phrasing** (`prompts/answer.md`, `ANSWER_MODEL`): the small model rewrites the draft for clarity using the facts only.
3. **Guards** (`lib/level2/guards.ts`) on every model answer: every number in the answer appears in the facts or the question; no personal identifiers (long digit runs, CNIC pattern, identifier words); not empty. A failing answer is regenerated once with the problems listed; if it fails again, the draft answer is used.
4. **Other rules**
   - Q8: a month counts as unpaid only if its billed amount was positive and no payment (blank or 0) was printed; a payment within PKR 1 of the bill counts as paid in full (KE rounds payments). Each history row's payment is compared with that row's bill, as printed. Status codes are passed through, not interpreted.
   - Q3: report the FPA amount and month as printed; on older LESCO report both the charge line and the total with taxes; say when the month or amount isn't printed.
   - Q4: the late amounts and surcharges as printed, paired in order (lowest first); the surcharge is computed as late amount − payable within due date only when it isn't printed, and labelled so.
   - Net-metered bills (record 005): usage answers say the figures are net billed units; Q10–Q12 say solar export makes estimates unreliable.
   - Missing values: the answer says what the bill doesn't show instead of guessing.

## Consequences

- Every number in `level2.csv` comes from code; the model can only reword.
- The draft answers make the fallback as correct as the model answer, only less fluent.
- If the answer key reads a question differently, the stated interpretation (and the secondary figure where given) still lets a reviewer follow the number.

## Results (M6, 2026-12-05)

`npm run generate` on the 10 test bills: 120/120 answers phrased by `gpt-5.4-mini` passed the guards on the first try (prompt `answer.md` v1 and v2); no retries, no draft fallbacks. Every question had the data it needed on every bill. 58 calculator, guard and retry tests.

Found while reading the outputs (fixed before adopting):

- **IESCO history bill amounts include unpaid amounts carried forward** (an unpaid month is followed by a larger bill that is paid in full). Q8 now reports such months as "appear to have been cleared" in the later month (`clearedLater`), and Q11 adds a caveat that the average may overstate the typical cost.
- A credit month with a payment (bill −377, paid 30,000) now mentions the payment.
- OCR-garbled late-payment labels (`Till 01--CT`) are not quoted; the tier is called "the first/second late payment amount".
- Prompt v2: keep the draft's hedges, never say "the bill shows" a computed value, yes/no openers only for yes/no questions, full month names.
