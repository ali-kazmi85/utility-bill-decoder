/**
 * A model-style raw extraction of training bill KESC_0008 (values as printed),
 * used to test normalisation and Level 1 projection. The Level 1 values match the
 * participant guide's worked example (§5.5, §6.2). No personal identifiers.
 */
import type { RawExtraction } from "../schema";

export const rawKesc0008: RawExtraction = {
  provider: "KE",
  tariff: "A1-R",
  sanctioned_load_kw: "3",
  bill_month: "Apr-26",
  reading_date: "03-Apr-26",
  issue_date: "07-Apr-2026",
  due_date: "21st Apr 2026",
  previous_reading: "8819",
  current_reading: "8970",
  units_consumed: "151",
  charges: [
    { label: "Fixed Charges", type: "fixed", amount: "900.00" },
    { label: "Variable Upto 100 Units (Protected)", type: "energy", amount: "1,054.00" },
    { label: "Variable Upto 200 Units (Protected)", type: "energy", amount: "663.51" },
    { label: "Uniform Quarterly Adjustment", type: "quarterly_adjustment", amount: "52.91" },
    { label: "FCA :Feb-26", type: "fpa", amount: "125.27" },
    { label: "Additional Surcharge (PHL)", type: "surcharge", amount: "64.93" },
  ],
  total_charges: "2,860.62",
  taxes: [
    { label: "Electricity Duty", type: "electricity_duty", amount: "29.41" },
    { label: "Sales Tax u/s 3(1)*", type: "gst", amount: "520.21" },
    { label: "MUCT (KMC)", type: "municipal_tax", amount: "20.00" },
  ],
  total_taxes: "569.62",
  current_bill: "3,430.24",
  arrears: "-0.53",
  payable_within_due_date: "3,430",
  late_payable_amounts: [
    { label: "Amount Payable from 22-Apr - 24-Apr with 5% LPS", amount: "3,574" },
    { label: "Amount Payable after 24-Apr-26 with 10% LPS", amount: "3,716" },
  ],
  late_payment_surcharges: [
    { label: "Late Payment Surcharge (5%)", amount: "143.03" },
    { label: "Late Payment Surcharge (10%)", amount: "286.06" },
  ],
  fpa: { amount: "125.27", month: "Feb-26" },
  history: [
    // 13-month usage chart (units only)
    { month: "Apr", year: "2025", units: "141", billed_amount: null, payment: null, status: null },
    { month: "May", year: "2025", units: "138", billed_amount: null, payment: null, status: null },
    { month: "Jun", year: "2025", units: "197", billed_amount: null, payment: null, status: null },
    { month: "Jul", year: "2025", units: "239", billed_amount: null, payment: null, status: null },
    { month: "Aug", year: "2025", units: "203", billed_amount: null, payment: null, status: null },
    { month: "Sep", year: "2025", units: "176", billed_amount: null, payment: null, status: null },
    { month: "Oct", year: "2025", units: "173", billed_amount: null, payment: null, status: null },
    { month: "Nov", year: "2025", units: "187", billed_amount: null, payment: null, status: null },
    { month: "Dec", year: "2025", units: "124", billed_amount: null, payment: null, status: null },
    { month: "Jan", year: "2026", units: "96", billed_amount: null, payment: null, status: null },
    { month: "Feb", year: "2026", units: "88", billed_amount: null, payment: null, status: null },
    { month: "Mar", year: "2026", units: "115", billed_amount: null, payment: null, status: null },
    { month: "Apr", year: "2026", units: "151", billed_amount: null, payment: null, status: null },
    // Billing & payment table (amounts only)
    { month: "03/26", year: null, units: null, billed_amount: "2,577.31", payment: "2577.00", status: null },
    { month: "02/26", year: null, units: null, billed_amount: "2,782.51", payment: "2783.00", status: null },
    { month: "01/26", year: null, units: null, billed_amount: "2,780.55", payment: "2780.00", status: null },
  ],
  registers: [
    { direction: "import", band: "total", label: "Energy", previous: "8819", present: "8970", units: "151", inferred: false },
  ],
  net_metering_evidence: [],
  meter_change: { detected: false, mco_date: null },
  carried_forward_units: null,
};

/** The guide's expected Level 1 JSON for KESC_0008. */
export const level1Kesc0008 = {
  provider: "KE",
  tariff: "A1-R",
  sanctioned_load_kw: 3,
  bill_month: "2026-04",
  reading_date: "2026-04-03",
  issue_date: "2026-04-07",
  due_date: "2026-04-21",
  previous_reading: 8819,
  current_reading: 8970,
  units_consumed: 151,
  charges: [
    { type: "fixed", amount: 900 },
    { type: "energy", amount: 1054 },
    { type: "energy", amount: 663.51 },
    { type: "quarterly_adjustment", amount: 52.91 },
    { type: "fpa", amount: 125.27 },
    { type: "surcharge", amount: 64.93 },
  ],
  total_charges: 2860.62,
  taxes: [
    { type: "electricity_duty", amount: 29.41 },
    { type: "gst", amount: 520.21 },
    { type: "municipal_tax", amount: 20 },
  ],
  total_taxes: 569.62,
  current_bill: 3430.24,
  arrears: -0.53,
  payable_within_due_date: 3430,
  payable_after_due_date: 3716,
};
