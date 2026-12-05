/**
 * Data shapes for the pipeline (records 001 and 005).
 *
 * 1. `RawExtraction`: what the vision model returns (strict structured output).
 *    Every printed value is a **string copied as printed** ("Rs. 3,430", "38209CR",
 *    "21st Apr 2026"), so the model never converts or recalculates; code does the
 *    conversion in `normalise.ts`. `null` means not printed, blank, covered or unreadable.
 * 2. `Bill`: the normalised internal record (numbers, ISO dates), used by checks,
 *    Level 2 calculators and the UI. Wider than Level 1.
 * 3. `Level1`: the exact object written to `level1.csv`.
 *
 * Strict structured outputs require every key to be present, so optional values
 * are `nullable()`, never `optional()`.
 */
import { z } from "zod";

export const PROVIDERS = ["KE", "LESCO", "IESCO"] as const;
export const CHARGE_TYPES = [
  "energy",
  "fixed",
  "fpa",
  "quarterly_adjustment",
  "surcharge",
  "meter_rent",
  "subsidy",
  "other",
] as const;
export const TAX_TYPES = ["gst", "electricity_duty", "income_tax", "municipal_tax", "other_tax"] as const;
export const REGISTER_DIRECTIONS = ["import", "export", "net"] as const;
export const REGISTER_BANDS = ["off_peak", "peak", "total"] as const;
export const NET_METERING_EVIDENCE = [
  "net_metering_text", // "NET METERING CONNECTION" or similar printed text
  "customer_type_nm", // KE customer type "NM"
  "net_metering_benefit_line", // a "Net Metering Benefit" credit line
  "export_register", // a register or block labelled export / EXP
  "negative_history_units", // negative units in the bill history
  "other",
] as const;

export type Provider = (typeof PROVIDERS)[number];
export type ChargeType = (typeof CHARGE_TYPES)[number];
export type TaxType = (typeof TAX_TYPES)[number];

/** A printed value, copied as text. */
const printed = z.string().nullable();

// ---------------------------------------------------------------------------
// 1. Model output
// ---------------------------------------------------------------------------

export const RawLineItem = z.object({
  label: z.string().describe("The line's label as printed, translated to English if in Urdu"),
  amount: printed.describe("The amount as printed, including any sign or CR suffix"),
});

export const RawCharge = RawLineItem.extend({ type: z.enum(CHARGE_TYPES) });
export const RawTax = RawLineItem.extend({ type: z.enum(TAX_TYPES) });

export const RawHistoryMonth = z.object({
  month: z.string().describe("Month as printed, e.g. 'Sep25', '03/26', 'Apr'"),
  year: printed.describe("Year printed for this column/group if the month lacks one, e.g. '2025'"),
  units: printed,
  billed_amount: printed,
  payment: printed,
  status: printed.describe("Status code printed next to the month, e.g. 'EX', 'SS'"),
});

export const RawRegister = z.object({
  direction: z.enum(REGISTER_DIRECTIONS),
  band: z.enum(REGISTER_BANDS),
  label: printed.describe("Row label as printed, or null if the row is unlabelled"),
  previous: printed,
  present: printed,
  units: printed,
  inferred: z.boolean().describe("True if direction/band were inferred from row order, not a label"),
});

export const RawExtraction = z.object({
  provider: z.enum(PROVIDERS),
  tariff: printed,
  sanctioned_load_kw: printed,
  bill_month: printed,
  reading_date: printed,
  issue_date: printed,
  due_date: printed,
  previous_reading: printed,
  current_reading: printed,
  units_consumed: printed,
  charges: z.array(RawCharge),
  total_charges: printed,
  taxes: z.array(RawTax),
  total_taxes: printed,
  current_bill: printed,
  arrears: printed,
  payable_within_due_date: printed,
  late_payable_amounts: z
    .array(RawLineItem)
    .describe("Every amount payable after the due date that is printed, e.g. 'Till 22-Apr - 24-Apr' and 'After 24-Apr'"),
  late_payment_surcharges: z
    .array(RawLineItem)
    .describe("Printed late payment surcharge amounts (the surcharge itself, not the total payable)"),
  fpa: z.object({
    amount: printed.describe("Fuel adjustment amount charged this bill (FPA/FCA)"),
    month: printed.describe("Month the fuel adjustment relates to, as printed, e.g. 'Feb-26'"),
  }),
  history: z.array(RawHistoryMonth),
  registers: z.array(RawRegister).describe("Every meter register row printed, one per row"),
  net_metering_evidence: z.array(
    z.object({ kind: z.enum(NET_METERING_EVIDENCE), text: z.string() }),
  ),
  meter_change: z.object({
    detected: z.boolean().describe("True if an MCO date, 'REPLACED' status or two meters are printed"),
    mco_date: printed,
  }),
  carried_forward_units: printed.describe("IESCO 'Remaining kWh' or similar, if printed"),
});
export type RawExtraction = z.infer<typeof RawExtraction>;

// ---------------------------------------------------------------------------
// 2. Normalised bill
// ---------------------------------------------------------------------------

const num = z.number().nullable();
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable();
const isoMonth = z.string().regex(/^\d{4}-\d{2}$/).nullable();

export const LineItem = z.object({ label: z.string(), amount: z.number() });
export const Charge = LineItem.extend({ type: z.enum(CHARGE_TYPES) });
export const Tax = LineItem.extend({ type: z.enum(TAX_TYPES) });

export const HistoryMonth = z.object({
  month: isoMonth,
  month_text: z.string(),
  units: num,
  billed_amount: num,
  payment: num,
  status: z.string().nullable(),
});

export const Register = z.object({
  direction: z.enum(REGISTER_DIRECTIONS),
  band: z.enum(REGISTER_BANDS),
  label: z.string().nullable(),
  previous: num,
  present: num,
  units: num,
  inferred: z.boolean(),
});

export const Bill = z.object({
  provider: z.enum(PROVIDERS),
  tariff: z.string().nullable(),
  sanctioned_load_kw: num,
  bill_month: isoMonth,
  reading_date: isoDate,
  issue_date: isoDate,
  due_date: isoDate,
  previous_reading: num,
  current_reading: num,
  units_consumed: num,
  charges: z.array(Charge),
  total_charges: num,
  taxes: z.array(Tax),
  total_taxes: num,
  current_bill: num,
  arrears: num,
  payable_within_due_date: num,
  late_payable_amounts: z.array(LineItem),
  late_payment_surcharges: z.array(LineItem),
  fpa: z.object({ amount: num, month: isoMonth, month_text: z.string().nullable() }),
  history: z.array(HistoryMonth),
  registers: z.array(Register),
  net_metering_evidence: z.array(z.object({ kind: z.enum(NET_METERING_EVIDENCE), text: z.string() })),
  net_metered: z.boolean(),
  meter_change: z.object({ detected: z.boolean(), mco_date: isoDate }),
  carried_forward_units: num,
});
export type Bill = z.infer<typeof Bill>;

// ---------------------------------------------------------------------------
// 3. Level 1 output (participant guide §5.1), key order as in the guide
// ---------------------------------------------------------------------------

export const Level1 = z.strictObject({
  provider: z.enum(PROVIDERS),
  tariff: z.string().nullable(),
  sanctioned_load_kw: num,
  bill_month: isoMonth,
  reading_date: isoDate,
  issue_date: isoDate,
  due_date: isoDate,
  previous_reading: num,
  current_reading: num,
  units_consumed: num,
  charges: z.array(z.strictObject({ type: z.enum(CHARGE_TYPES), amount: z.number() })),
  total_charges: num,
  taxes: z.array(z.strictObject({ type: z.enum(TAX_TYPES), amount: z.number() })),
  total_taxes: num,
  current_bill: num,
  arrears: num,
  payable_within_due_date: num,
  payable_after_due_date: num,
});
export type Level1 = z.infer<typeof Level1>;

export const LEVEL1_KEYS = Object.keys(Level1.shape) as (keyof Level1)[];
