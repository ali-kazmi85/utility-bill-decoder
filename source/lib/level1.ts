/**
 * Normalised `Bill` → the exact Level 1 object (guide §5.1, record 005).
 */
import { Level1, type Bill } from "./schema";

/** Readings only make sense for a single register with no meter change (record 005). */
function hasSingleReading(bill: Bill): boolean {
  return bill.registers.length <= 1 && !bill.meter_change.detected;
}

export function projectLevel1(bill: Bill): Level1 {
  const single = hasSingleReading(bill);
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
    previous_reading: single ? bill.previous_reading : null,
    current_reading: single ? bill.current_reading : null,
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
