/**
 * Arithmetic and consistency checks on an extraction (record 004, layouts from record 008).
 *
 * A failed check never changes a value by itself: it flags the fields involved so
 * reconciliation can prefer a value that passes, or look closer. Checks whose inputs
 * are missing are skipped. Amounts are compared with a ±1 tolerance because bills
 * round the totals they print.
 *
 * Rules calibrated on the training bills and research samples:
 * - KE:    charges + taxes = current bill; payable = current bill + previous dues.
 * - AMI:   Net Electricity Charges + Taxes = Current Bill;
 *          Grand Total = Current Bill + Total FPA + Arrears.
 * - Older: as AMI, but the current bill may exclude the FPA (IESCO 2025 sample:
 *          977.22 + 210 = 1,215 − 28).
 * - All:   highest late amount = payable + the matching (highest) surcharge.
 */
import type { Bill, Level1 } from "./schema";

export type Layout = "ke" | "ami" | "older";

export type CheckId =
  | "charges_sum"
  | "taxes_sum"
  | "current_bill"
  | "payable_within"
  | "payable_after"
  | "readings"
  | "dates";

export type Level1Field = keyof Level1;

export interface CheckResult {
  id: CheckId;
  /** The Level 1 fields the check depends on. */
  fields: Level1Field[];
  status: "pass" | "fail" | "skip";
  detail: string;
}

/** Level 1 values plus the internal values some checks need. */
export interface CheckFacts extends Level1 {
  fpa_amount: number | null;
  late_payment_surcharges: number[];
  net_metered: boolean;
  /** Printed units of each meter register row; on time-of-use bills Level 1 readings are the off-peak row. */
  register_units?: number[];
}

export function factsFrom(bill: Bill, level1: Level1): CheckFacts {
  return {
    ...level1,
    fpa_amount: bill.fpa.amount,
    late_payment_surcharges: bill.late_payment_surcharges.map((s) => s.amount),
    net_metered: bill.net_metered,
    register_units: bill.registers.map((r) => r.units).filter((u): u is number => u !== null),
  };
}

export function detectLayout(f: Pick<CheckFacts, "provider" | "charges" | "taxes">): Layout {
  if (f.provider === "KE") return "ke";
  const amiTypes = f.charges.every((c) => c.type === "energy" || c.type === "subsidy");
  return f.taxes.length === 0 && amiTypes ? "ami" : "older";
}

const TOL = 1.005;
const near = (a: number, b: number) => Math.abs(a - b) <= TOL;
const sum = (xs: { amount: number }[]) => xs.reduce((s, x) => s + x.amount, 0);
const fmt = (n: number) => String(Math.round(n * 100) / 100);
const present = (...xs: unknown[]) => xs.every((x) => x !== null && x !== undefined);

type Outcome = Pick<CheckResult, "status" | "detail">;
const skip = (detail: string): Outcome => ({ status: "skip", detail });

/** Pass if `actual` matches any of the candidate formulas. */
function oneOf(actual: number, candidates: [string, number][]): Outcome {
  const hit = candidates.find(([, v]) => near(v, actual));
  if (hit) return { status: "pass", detail: `${hit[0]} = ${fmt(hit[1])} ≈ ${fmt(actual)}` };
  return {
    status: "fail",
    detail: `${fmt(actual)} matches none of: ${candidates.map(([n, v]) => `${n} = ${fmt(v)}`).join("; ")}`,
  };
}

function monthIndex(iso: string): number {
  const [y, m] = iso.split("-").map(Number);
  return y * 12 + m - 1;
}

const CHECKS: { id: CheckId; fields: Level1Field[]; run: (f: CheckFacts, layout: Layout) => Outcome }[] = [
  {
    id: "charges_sum",
    fields: ["charges", "total_charges"],
    run: (f) =>
      f.charges.length === 0 || f.total_charges === null
        ? skip("no charge lines or no total")
        : oneOf(f.total_charges, [["sum of charge lines", sum(f.charges)]]),
  },
  {
    id: "taxes_sum",
    fields: ["taxes", "total_taxes"],
    run: (f) =>
      f.taxes.length === 0 || f.total_taxes === null
        ? skip("no tax lines or no total")
        : oneOf(f.total_taxes, [["sum of tax lines", sum(f.taxes)]]),
  },
  {
    id: "current_bill",
    fields: ["total_charges", "total_taxes", "current_bill"],
    run: (f, layout) => {
      if (!present(f.total_charges, f.total_taxes, f.current_bill)) return skip("a total is missing");
      const base = f.total_charges! + f.total_taxes!;
      const candidates: [string, number][] = [["charges + taxes", base]];
      if (layout === "older" && f.fpa_amount !== null) candidates.push(["charges + taxes − FPA", base - f.fpa_amount]);
      return oneOf(f.current_bill!, candidates);
    },
  },
  {
    id: "payable_within",
    fields: ["current_bill", "arrears", "payable_within_due_date"],
    run: (f, layout) => {
      if (!present(f.current_bill, f.payable_within_due_date)) return skip("current bill or payable missing");
      // KE net-metered bills print the amount due after the net-metering benefit.
      if (layout === "ke" && f.net_metered) return skip("KE net-metered bill");
      const base = f.current_bill! + (f.arrears ?? 0);
      const candidates: [string, number][] = [["current bill + arrears", base]];
      if (layout !== "ke" && f.fpa_amount !== null) candidates.push(["current bill + FPA + arrears", base + f.fpa_amount]);
      return oneOf(f.payable_within_due_date!, candidates);
    },
  },
  {
    id: "payable_after",
    fields: ["payable_within_due_date", "payable_after_due_date"],
    run: (f) => {
      const surcharge = Math.max(0, ...f.late_payment_surcharges);
      if (!present(f.payable_within_due_date, f.payable_after_due_date) || surcharge === 0)
        return skip("no late amount or surcharge printed");
      return oneOf(f.payable_after_due_date!, [["payable + highest surcharge", f.payable_within_due_date! + surcharge]]);
    },
  },
  {
    id: "readings",
    fields: ["previous_reading", "current_reading", "units_consumed"],
    run: (f) => {
      if (!present(f.previous_reading, f.current_reading, f.units_consumed)) return skip("a reading or units missing");
      // Round away float noise (6625.57 − 5949.08 = 676.4899999…).
      const diff = Math.round((f.current_reading! - f.previous_reading!) * 1000) / 1000;
      // AMI meters print decimal readings but whole units: accept the difference rounded up, down or to nearest.
      const fractional = !Number.isInteger(f.current_reading) || !Number.isInteger(f.previous_reading);
      const gives = (units: number) =>
        fractional || !Number.isInteger(units) ? Math.abs(diff - units) < 1 : diff === units;
      const rows = f.register_units ?? [];
      if (rows.length > 1) {
        // Time-of-use: the readings are one row (off-peak); the rows together make the printed units.
        const total = rows.reduce((s, u) => s + u, 0);
        const ok = rows.some(gives) && Math.abs(total - f.units_consumed!) < 1;
        return ok
          ? { status: "pass", detail: `${f.current_reading} − ${f.previous_reading} = ${diff} (one register); registers sum to ${fmt(total)}` }
          : { status: "fail", detail: `${f.current_reading} − ${f.previous_reading} = ${diff}; registers ${rows.join(" + ")}, units ${f.units_consumed}` };
      }
      const ok = fractional ? f.units_consumed === Math.floor(diff) || f.units_consumed === Math.ceil(diff) : diff === f.units_consumed;
      return ok
        ? { status: "pass", detail: `${f.current_reading} − ${f.previous_reading} = ${diff}` }
        : { status: "fail", detail: `${f.current_reading} − ${f.previous_reading} = ${diff}, units ${f.units_consumed}` };
    },
  },
  {
    id: "dates",
    fields: ["bill_month", "reading_date", "issue_date", "due_date"],
    run: (f) => {
      const problems: string[] = [];
      if (f.reading_date && f.issue_date && f.reading_date > f.issue_date) problems.push("reading after issue");
      if (f.issue_date && f.due_date && f.issue_date > f.due_date) problems.push("issue after due");
      if (f.reading_date && f.due_date && f.reading_date > f.due_date) problems.push("reading after due");
      const anchor = f.issue_date ?? f.reading_date ?? f.due_date;
      if (f.bill_month && anchor) {
        const gap = monthIndex(anchor.slice(0, 7)) - monthIndex(f.bill_month);
        if (gap < 0 || gap > 1) problems.push(`bill month ${f.bill_month} vs date ${anchor}`);
      }
      if (!f.bill_month && !f.reading_date && !f.issue_date && !f.due_date) return skip("no dates");
      return problems.length ? { status: "fail", detail: problems.join("; ") } : { status: "pass", detail: "in order" };
    },
  },
];

export function runChecks(f: CheckFacts): CheckResult[] {
  const layout = detectLayout(f);
  return CHECKS.map(({ id, fields, run }) => ({ id, fields, ...run(f, layout) }));
}

/** Every field involved in a failing check. */
export function failingFields(results: CheckResult[]): Set<Level1Field> {
  return new Set(results.filter((r) => r.status === "fail").flatMap((r) => r.fields));
}
