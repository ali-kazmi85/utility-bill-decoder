import { describe, expect, it } from "vitest";
import { normaliseExtraction } from "./bill";
import { rawKesc0008 } from "./fixtures/raw-kesc-0008";
import { Bill, type RawExtraction } from "./schema";

const raw = (overrides: Partial<RawExtraction> = {}): RawExtraction => ({
  ...structuredClone(rawKesc0008),
  ...overrides,
});

describe("normaliseExtraction", () => {
  it("produces a valid Bill from a full extraction", () => {
    const bill = normaliseExtraction(raw());
    expect(() => Bill.parse(bill)).not.toThrow();
    expect(bill.bill_month).toBe("2026-04");
    expect(bill.due_date).toBe("2026-04-21");
    expect(bill.arrears).toBe(-0.53);
    expect(bill.fpa).toEqual({ amount: 125.27, month: "2026-02", month_text: "Feb-26" });
    expect(bill.net_metered).toBe(false);
  });

  it("keeps the tariff exactly as printed, trimmed, and null when blank", () => {
    expect(normaliseExtraction(raw({ tariff: " A-1a(01) " })).tariff).toBe("A-1a(01)");
    expect(normaliseExtraction(raw({ tariff: "  " })).tariff).toBeNull();
  });

  it("skips blank, unreadable and zero charge and tax lines, keeping repeats", () => {
    const bill = normaliseExtraction(
      raw({
        charges: [
          { label: "Energy 1", type: "energy", amount: "100" },
          { label: "Energy 2", type: "energy", amount: "200" },
          { label: "Meter rent", type: "meter_rent", amount: "0" },
          { label: "Blank", type: "other", amount: null },
          { label: "Dash", type: "other", amount: "-" },
        ],
        taxes: [
          { label: "GST", type: "gst", amount: "18.00" },
          { label: "TV fee", type: "other_tax", amount: "0.00" },
        ],
      }),
    );
    expect(bill.charges.map((c) => [c.type, c.amount])).toEqual([
      ["energy", 100],
      ["energy", 200],
    ]);
    expect(bill.taxes.map((t) => [t.type, t.amount])).toEqual([["gst", 18]]);
  });

  it("records subsidies and CR credits as negative", () => {
    const bill = normaliseExtraction(
      raw({
        charges: [
          { label: "Subsidies", type: "subsidy", amount: "3332" },
          { label: "Govt relief", type: "subsidy", amount: "-50" },
          { label: "Net Metering Benefit", type: "other", amount: "38209CR" },
        ],
      }),
    );
    expect(bill.charges.map((c) => c.amount)).toEqual([-3332, -50, -38209]);
  });

  it("parses late amounts and surcharges", () => {
    const bill = normaliseExtraction(raw());
    expect(bill.late_payable_amounts.map((l) => l.amount)).toEqual([3574, 3716]);
    expect(bill.late_payment_surcharges.map((l) => l.amount)).toEqual([143.03, 286.06]);
  });

  it("merges history rows for the same month and sorts oldest first", () => {
    const bill = normaliseExtraction(raw());
    expect(bill.history).toHaveLength(13);
    expect(bill.history[0]).toMatchObject({ month: "2025-04", units: 141, billed_amount: null });
    const mar = bill.history.find((h) => h.month === "2026-03");
    expect(mar).toMatchObject({ units: 115, billed_amount: 2577.31, payment: 2577 });
    expect(bill.history.at(-1)).toMatchObject({ month: "2026-04", units: 151 });
  });

  it("keeps negative history values and status codes", () => {
    const bill = normaliseExtraction(
      raw({
        history: [
          { month: "Jun26", year: null, units: "-812", billed_amount: "-15,230", payment: null, status: "SS" },
        ],
      }),
    );
    expect(bill.history).toEqual([
      { month: "2026-06", month_text: "Jun26", units: -812, billed_amount: -15230, payment: null, status: "SS" },
    ]);
  });

  it("keeps history rows whose month can't be parsed, after the dated ones", () => {
    const bill = normaliseExtraction(
      raw({
        history: [
          { month: "??", year: null, units: "10", billed_amount: null, payment: null, status: null },
          { month: "Jan26", year: null, units: "20", billed_amount: null, payment: null, status: null },
        ],
      }),
    );
    expect(bill.history.map((h) => [h.month, h.units])).toEqual([
      ["2026-01", 20],
      [null, 10],
    ]);
  });

  it("flags net metering when any evidence is found", () => {
    const bill = normaliseExtraction(
      raw({ net_metering_evidence: [{ kind: "net_metering_text", text: "NET METERING CONNECTION" }] }),
    );
    expect(bill.net_metered).toBe(true);
  });

  it("normalises registers, meter change and carried-forward units", () => {
    const bill = normaliseExtraction(
      raw({
        registers: [
          { direction: "export", band: "off_peak", label: "EXP (O)", previous: "0", present: "1,200", units: "1200", inferred: false },
        ],
        meter_change: { detected: true, mco_date: "15-May-25" },
        carried_forward_units: "1,223",
      }),
    );
    expect(bill.registers[0]).toMatchObject({ previous: 0, present: 1200, units: 1200 });
    expect(bill.meter_change).toEqual({ detected: true, mco_date: "2025-05-15" });
    expect(bill.carried_forward_units).toBe(1223);
  });

  it("returns null for unparseable printed values instead of guessing", () => {
    const bill = normaliseExtraction(raw({ current_bill: "3,4??", due_date: "soon", bill_month: "x" }));
    expect(bill.current_bill).toBeNull();
    expect(bill.due_date).toBeNull();
    expect(bill.bill_month).toBeNull();
  });
});
