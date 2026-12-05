import { describe, expect, it } from "vitest";
import { normaliseAnswer, rereadQuestion } from "./reread";

const a = (field: string, printed: string | null, items: { label: string; type: string; amount: string | null }[] | null = null) =>
  normaliseAnswer({ field: field as never, printed, items, where: "x" });

describe("normaliseAnswer", () => {
  it("normalises each field like a first read", () => {
    expect(a("current_bill", "Rs. 3,430.24")).toBe(3430.24);
    expect(a("arrears", "38209CR")).toBe(-38209);
    expect(a("units_consumed", "151")).toBe(151);
    expect(a("bill_month", "Apr-26")).toBe("2026-04");
    expect(a("due_date", "21st Apr 2026")).toBe("2026-04-21");
    expect(a("tariff", " A1-R ")).toBe("A1-R");
    expect(a("provider", "KESC")).toBe("KE");
    expect(a("provider", "WAPDA")).toBeNull();
    expect(a("payable_after_due_date", null)).toBeNull();
  });

  it("normalises line items: drops 0 lines, makes subsidies negative, maps unknown types", () => {
    expect(
      a("charges", null, [
        { label: "Total Electricity Charges", type: "energy", amount: "6,102" },
        { label: "Subsidies", type: "subsidy", amount: "3,332" },
        { label: "Meter Rent", type: "rent", amount: "25" },
        { label: "Zero", type: "fixed", amount: "0" },
      ]),
    ).toEqual([
      { type: "energy", amount: 6102 },
      { type: "subsidy", amount: -3332 },
      { type: "other", amount: 25 },
    ]);
    expect(a("taxes", null, [{ label: "PTV", type: "tv_fee", amount: "35" }])).toEqual([{ type: "other_tax", amount: 35 }]);
    expect(a("taxes", null, null)).toEqual([]);
  });
});

describe("rereadQuestion", () => {
  it("lists each disputed field with both reads", () => {
    const q = rereadQuestion([
      { field: "tariff", candidates: ["A1-R", "A1-B"] },
      { field: "arrears", candidates: [null, -0.53] },
    ]);
    expect(q).toContain('- `tariff`: read 1 = "A1-R"; read 2 = "A1-B"');
    expect(q).toContain("- `arrears`: read 1 = null (not printed / unreadable); read 2 = -0.53");
  });
});

describe("normaliseAnswer outside Level 1", () => {
  it("history cells, FPA and the net-metering flag", () => {
    expect(a("history.2026-02.units", "116")).toBe(116);
    expect(a("history.2025-07.units", "-781")).toBe(-781);
    expect(a("history.2026-06.payment", "3,600")).toBe(3600);
    expect(a("history.2026-06.billed_amount", null)).toBeNull();
    expect(a("fpa.month", "Feb-26")).toBe("2026-02");
    expect(a("fpa.amount", "-28")).toBe(-28);
    expect(a("net_metered", "NET METERING CONNECTION")).toBe(true);
    expect(a("net_metered", null)).toBe(false);
  });
});
