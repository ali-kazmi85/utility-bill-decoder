/**
 * What the web app receives for a bill (record 010): the normalised bill, its Level 1
 * object, per-field confidence and plain-language flags. Raw read values from the
 * two reads are not sent; only how each field was settled.
 */
import type { Extraction } from "../extract";
import { monthName } from "../level2/format";
import type { Confidence, Resolution } from "../reconcile";
import type { Bill, Level1 } from "../schema";
import type { VerifiedExtraction } from "../verify";

export interface FieldStatus {
  confidence: Confidence;
  resolution: Resolution;
  note: string | null;
}

export interface Flag {
  field: string;
  label: string;
  message: string;
}

export interface BillView {
  /** `first`: the first read, shown while verification runs. `verified`: the final result. */
  stage: "first" | "verified";
  /** True when two reads were compared. */
  verified: boolean;
  level1: Level1;
  bill: Bill;
  fields: Partial<Record<keyof Level1, FieldStatus>>;
  flags: Flag[];
  failedChecks: string[];
  notice: string | null;
}

export const FIELD_LABELS: Record<keyof Level1, string> = {
  provider: "Provider",
  tariff: "Tariff",
  sanctioned_load_kw: "Sanctioned load",
  bill_month: "Bill month",
  reading_date: "Reading date",
  issue_date: "Issue date",
  due_date: "Due date",
  previous_reading: "Previous reading",
  current_reading: "Current reading",
  units_consumed: "Units consumed",
  charges: "Charges",
  total_charges: "Total charges",
  taxes: "Taxes",
  total_taxes: "Total taxes",
  current_bill: "Current bill",
  arrears: "Arrears",
  payable_within_due_date: "Payable by the due date",
  payable_after_due_date: "Payable after the due date",
};

const HISTORY_LABELS: Record<string, string> = { units: "Units", billed_amount: "Billed amount", payment: "Payment" };

/** "history.2025-09.units" → "Units, September 2025"; "fpa.amount" → "Fuel adjustment amount". */
export function labelFor(field: string): string {
  if (field in FIELD_LABELS) return FIELD_LABELS[field as keyof Level1];
  const h = /^history\.(\d{4}-\d{2})\.(\w+)$/.exec(field);
  if (h) return `${HISTORY_LABELS[h[2]] ?? h[2]}, ${monthName(h[1])}`;
  if (field === "fpa.amount") return "Fuel adjustment amount";
  if (field === "fpa.month") return "Fuel adjustment month";
  if (field === "net_metered") return "Net metering";
  return field;
}

const BLANKED = "The two reads disagreed and a closer look couldn't settle it, so this value is left blank.";
const UNCONFIRMED = "Verification couldn't confirm this value. Check it against your bill.";

export function viewFromFirst(ex: Extraction): BillView {
  return { stage: "first", verified: false, level1: ex.level1, bill: ex.bill, fields: {}, flags: [], failedChecks: [], notice: null };
}

export function viewFromVerified(v: VerifiedExtraction): BillView {
  const r = v.reconciliation;
  const fields: BillView["fields"] = {};
  const flags: Flag[] = [];
  for (const f of r.fields) {
    fields[f.field] = { confidence: f.confidence, resolution: f.resolution, note: f.note ?? null };
    if (f.resolution === "null") flags.push({ field: f.field, label: labelFor(f.field), message: BLANKED });
    else if (f.confidence === "low") flags.push({ field: f.field, label: labelFor(f.field), message: UNCONFIRMED });
  }
  for (const o of r.otherDisagreements) {
    if (o.resolution === "null") flags.push({ field: o.field, label: labelFor(o.field), message: BLANKED });
    else if (o.resolution === "kept_first") flags.push({ field: o.field, label: labelFor(o.field), message: UNCONFIRMED });
  }
  return {
    stage: "verified",
    verified: v.meta.verified,
    level1: v.level1,
    bill: v.bill,
    fields,
    flags,
    failedChecks: r.checks.final.filter((c) => c.status === "fail").map((c) => c.detail),
    notice: v.meta.verified
      ? null
      : "Only one read of the bill succeeded, so the values couldn't be cross-checked. Check important amounts against your bill.",
  };
}

/** False when a read found almost nothing a bill always prints (not a bill, or unreadable). */
export function looksLikeBill(l1: Level1): boolean {
  const key = [l1.bill_month, l1.due_date, l1.units_consumed, l1.current_bill, l1.payable_within_due_date];
  return key.filter((v) => v != null).length >= 2;
}
