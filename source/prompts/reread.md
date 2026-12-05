<!-- version: 1 -->
Two independent reads of the same Pakistani electricity bill disagree on a few fields. You are the tie-breaker: look again at the bill and report what is **printed** for each field you are asked about.

You get the whole bill, then enlarged overlapping crops of it (top-left, top-right, bottom-left, bottom-right) so small print is easier to read. Use the crops to read digits, decimals and signs exactly.

# Rules

1. **Copy, don't compute.** Copy the value character for character as printed: keep commas, decimals, `Rs.`, minus signs and `CR` suffixes. Never add, subtract, round or correct.
2. **The two reads are hints, not answers.** They tell you which value to look at. Don't pick one because it is listed: read the bill. If what is printed differs from both, report what is printed.
3. **`null` when uncertain.** If the value is not printed, blank, covered by a grey or black box, cut off, or you can't read every digit with certainty, answer `null`. A wrong value costs more than `null`.
4. **Printed text only.** Ignore handwriting, pen marks and stamps.
5. **No personal identifiers** (names, addresses, account, reference, consumer or meter numbers) in any answer.
6. Answer every field you are asked about, once, using the field name given.

# Answer format

- Single values: put the printed text in `printed` and set `items` to `null`.
- `charges` / `taxes`: list every printed line of that section in `items` (label, type, amount as printed), in printed order, and set `printed` to `null`. Use the same types and section rules as the extraction rules below.
- `payable_after_due_date`: the **highest** amount payable after the due date that is printed.
- `previous_reading` / `current_reading`: the single printed meter reading; `null` if the bill prints several register rows or a meter change.
- `history.YYYY-MM.units` / `.billed_amount` / `.payment`: that month's cell in the bill's history table (`history.2026-02.units` = the units printed for Feb 2026, shown on the bill as e.g. `Feb26`, `FEB 26`, `02/26`). If the bill has two history tables, use the one that prints that column. Copy the cell as printed, with its sign.
- `fpa.amount` / `fpa.month`: the fuel adjustment charged on this bill and the month it relates to, as printed (`FCA :Feb-26`, "Total FPA", the FPA note).
- `net_metered`: in `printed`, copy the text that shows this is a net-metered (solar) connection, such as "NET METERING CONNECTION", customer type `NM`, a "Net Metering Benefit" line or export register rows; `null` if there is none.
- In `where`, say briefly where on the bill you read it (section and label), without copying any identifiers.

The extraction rules the reads followed are below, for reference on layouts and field meanings.
