/**
 * Normalised `Bill` → the exact Level 1 object (guide §5.1, record 005).
 */
import { Level1, type Bill } from "./schema";

/**
 * The printed reading pair for Level 1 (records 005, 008):
 * - one register and no meter change → the printed previous/present readings;
 * - time-of-use (several registers, all import, not net-metered, no meter change) → the
 *   off-peak row as printed, the bill's main register;
 * - anything else (net-metered, export/net rows, meter change) → null.
 */
function readingPair(bill: Bill): { previous: number | null; current: number | null } {
  const none = { previous: null, current: null };
  if (bill.meter_change.detected) return none;
  if (bill.registers.length <= 1) return { previous: bill.previous_reading, current: bill.current_reading };
  if (bill.net_metered || bill.registers.some((r) => r.direction !== "import")) return none;
  const offPeak = bill.registers.filter((r) => r.band === "off_peak");
  if (offPeak.length !== 1) return none;
  return { previous: offPeak[0].previous, current: offPeak[0].present };
}

export function projectLevel1(bill: Bill): Level1 {
  const reading = readingPair(bill);
  const late = bill.late_payable_amounts.map((l) => l.amount);

  // Built in the guide's key order; Level1.parse checks every field and type.
  return Level1.parse({
    provider: bill.provider,
    tariff: bill.tariff,
    sanctioned_load_kw: bill.sanctioned_load_kw,
    bill_month: bill.bill_month,
    reading_date: bill.reading_date,
    issue_date: bill.issue_date,
    due_date: bill.due_date,
    previous_reading: reading.previous,
    current_reading: reading.current,
    units_consumed: bill.units_consumed,
    charges: bill.charges.map(({ type, amount }) => ({ type, amount })),
    total_charges: bill.total_charges,
    taxes: bill.taxes.map(({ type, amount }) => ({ type, amount })),
    total_taxes: bill.total_taxes,
    current_bill: bill.current_bill,
    arrears: bill.arrears,
    payable_within_due_date: bill.payable_within_due_date,
    // Guide §5.3: the highest late amount when several are shown.
    payable_after_due_date: late.length ? Math.max(...late) : null,
  });
}

/** One-line JSON for the `json` cell of level1.csv. */
export function toLevel1Json(bill: Bill): string {
  return JSON.stringify(projectLevel1(bill));
}
