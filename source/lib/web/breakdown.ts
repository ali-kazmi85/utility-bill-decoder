/**
 * "How your bill adds up" for the web app (record 010): printed totals arranged as
 * charges + taxes = this month's bill, then arrears and a separately billed fuel
 * adjustment up to the amount payable. Amounts are as printed; the only computed
 * values are line sums when no total is printed and a gap shown as a labelled difference.
 */
import { round2 } from "../level2/format";
import type { Bill } from "../schema";

export interface Part {
  key: "charges" | "taxes" | "other";
  label: string;
  amount: number;
}

export interface Adjustment {
  key: "arrears" | "fpa" | "other";
  label: string;
  amount: number;
}

export interface Breakdown {
  parts: Part[];
  currentBill: number | null;
  adjustments: Adjustment[];
  payable: number | null;
  /** True when the payable differs from the sum by under PKR 1 (bills round it). */
  rounded: boolean;
}

const near = (a: number, b: number) => Math.abs(a - b) <= 1;
const sum = (xs: number[]) => round2(xs.reduce((a, b) => a + b, 0));

export function billBreakdown(bill: Bill): Breakdown | null {
  const charges = bill.total_charges ?? (bill.charges.length ? sum(bill.charges.map((c) => c.amount)) : null);
  const taxes = bill.total_taxes ?? (bill.taxes.length ? sum(bill.taxes.map((t) => t.amount)) : null);
  const parts: Part[] = [];
  if (charges != null) parts.push({ key: "charges", label: "Charges", amount: charges });
  if (taxes != null) parts.push({ key: "taxes", label: "Taxes", amount: taxes });
  const current = bill.current_bill;
  if (!parts.length && current == null) return null;

  if (current != null && parts.length) {
    const gap = round2(current - sum(parts.map((p) => p.amount)));
    if (!near(gap, 0)) parts.push({ key: "other", label: "Other amounts (difference)", amount: gap });
  }

  const adjustments: Adjustment[] = [];
  const payable = bill.payable_within_due_date;
  let rounded = false;
  if (current != null) {
    const arrears = bill.arrears ?? 0;
    if (arrears !== 0) adjustments.push({ key: "arrears", label: arrears < 0 ? "Credit from earlier bills" : "Arrears", amount: arrears });
    const fpa = bill.fpa.amount;
    if (payable != null && fpa && near(current + arrears + fpa, payable) && !near(current + arrears, payable)) {
      adjustments.push({ key: "fpa", label: "Fuel adjustment (billed separately)", amount: fpa });
    }
    if (payable != null) {
      const gap = round2(payable - current - sum(adjustments.map((a) => a.amount)));
      if (!near(gap, 0)) adjustments.push({ key: "other", label: "Other amounts (difference)", amount: gap });
      else rounded = gap !== 0;
    }
  }
  return { parts, currentBill: current, adjustments, payable, rounded };
}
