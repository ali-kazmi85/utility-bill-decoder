/**
 * Bills for Level 2 tests. KESC_0008 is the guide's training bill (normalised from
 * the raw fixture); the others are invented to cover the IESCO/LESCO history layout,
 * unpaid months and net metering (record 005). No personal identifiers.
 */
import { normaliseExtraction } from "../bill";
import { rawKesc0008 } from "../fixtures/raw-kesc-0008";
import type { Bill } from "../schema";

export const kesc0008 = (): Bill => normaliseExtraction(structuredClone(rawKesc0008));

type Row = [month: string, units: number | null, billed?: number | null, payment?: number | null, status?: string | null];

export function history(rows: Row[]): Bill["history"] {
  return rows.map(([month, units, billed = null, payment = null, status = null]) => ({
    month,
    month_text: month,
    units,
    billed_amount: billed,
    payment,
    status,
  }));
}

/** IESCO AMI layout: 12 previous months with amounts, FPA billed outside the current bill, unpaid months. */
export function iescoBill(overrides: Partial<Bill> = {}): Bill {
  return {
    provider: "IESCO",
    tariff: "A-1a(01)",
    sanctioned_load_kw: 2,
    bill_month: "2026-08",
    reading_date: "2026-08-10",
    issue_date: "2026-08-12",
    due_date: "2026-08-24",
    previous_reading: 5000,
    current_reading: 5600,
    units_consumed: 600,
    charges: [{ label: "Total Electricity Charges", type: "energy", amount: 25000 }],
    total_charges: 25000,
    taxes: [{ label: "GST", type: "gst", amount: 5000 }],
    total_taxes: 5000,
    current_bill: 30000,
    arrears: 20000,
    payable_within_due_date: 50300,
    late_payable_amounts: [
      { label: "Till 27-AUG-26", amount: 51800 },
      { label: "After 27-AUG-26", amount: 53300 },
    ],
    late_payment_surcharges: [
      { label: "L.P SURCHARGE", amount: 1500 },
      { label: "L.P SURCHARGE", amount: 3000 },
    ],
    fpa: { amount: 300, month: "2026-06", month_text: "Jun-26" },
    history: history([
      ["2025-08", 700, 70000, 70000],
      ["2025-09", 550, 30000, 0],
      ["2025-10", 500, 28000, 58000],
      ["2025-11", 200, 6000, 6000, "EX"],
      ["2025-12", 150, 4500, 4500],
      ["2026-01", 140, 4200, 4200],
      ["2026-02", 160, 5000, null],
      ["2026-03", 150, 6000, 3000],
      ["2026-04", 180, 7000, 7000],
      ["2026-05", 250, 11000, 11000],
      ["2026-06", 400, 30000, 30000],
      ["2026-07", 500, 28000, 8000],
    ]),
    registers: [{ direction: "import", band: "total", label: null, previous: 5000, present: 5600, units: 600, inferred: false }],
    net_metering_evidence: [],
    net_metered: false,
    meter_change: { detected: false, mco_date: null },
    carried_forward_units: null,
    ...overrides,
  };
}

/** LESCO net-metered: exports in some months (negative units and bills), payments blank while in credit. */
export function netMeteredBill(overrides: Partial<Bill> = {}): Bill {
  return iescoBill({
    provider: "LESCO",
    bill_month: "2026-04",
    units_consumed: 120,
    previous_reading: null,
    current_reading: null,
    current_bill: 4000,
    arrears: -1000,
    payable_within_due_date: 3000,
    fpa: { amount: null, month: null, month_text: null },
    history: history([
      ["2025-04", -300, -9000, null],
      ["2025-05", -500, -15000, null],
      ["2025-06", -200, -6000, null],
      ["2025-07", 100, 3000, 3000],
      ["2025-08", 150, 4500, 4500],
      ["2025-09", 50, 1500, 1500],
      ["2025-10", -100, -3000, null],
      ["2025-11", 200, 6000, 6000],
      ["2025-12", 300, 9000, 9000],
      ["2026-01", 350, 10500, 10500],
      ["2026-02", 250, 7500, 7500],
      ["2026-03", 80, 2400, 2400],
    ]),
    registers: [
      { direction: "import", band: "off_peak", label: "IMP (O)", previous: 1000, present: 1200, units: 200, inferred: false },
      { direction: "import", band: "peak", label: "IMP (P)", previous: 300, present: 340, units: 40, inferred: false },
      { direction: "export", band: "off_peak", label: "EXP (O)", previous: 800, present: 920, units: 120, inferred: false },
      { direction: "export", band: "peak", label: "EXP (P)", previous: 0, present: 0, units: 0, inferred: false },
    ],
    net_metering_evidence: [
      { kind: "net_metering_text", text: "NET METERING CONNECTION" },
      { kind: "export_register", text: "EXP (O)" },
    ],
    net_metered: true,
    ...overrides,
  });
}
