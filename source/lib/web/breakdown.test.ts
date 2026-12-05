import { describe, expect, it } from "vitest";
import { iescoBill, kesc0008 } from "../level2/fixtures";
import { billBreakdown } from "./breakdown";

describe("billBreakdown", () => {
  it("KE: charges + taxes = this month's bill; plus the arrears credit = payable (rounded)", () => {
    const b = billBreakdown(kesc0008())!;
    expect(b.parts).toEqual([
      { key: "charges", label: "Charges", amount: 2860.62 },
      { key: "taxes", label: "Taxes", amount: 569.62 },
    ]);
    expect(b.currentBill).toBe(3430.24);
    expect(b.adjustments).toEqual([{ key: "arrears", label: "Credit from earlier bills", amount: -0.53 }]);
    expect(b.payable).toBe(3430);
    expect(b.rounded).toBe(true);
  });

  it("IESCO: the fuel adjustment billed separately is added to the payable", () => {
    const b = billBreakdown(iescoBill())!;
    expect(b.parts.map((p) => p.amount)).toEqual([25000, 5000]);
    expect(b.adjustments).toEqual([
      { key: "arrears", label: "Arrears", amount: 20000 },
      { key: "fpa", label: "Fuel adjustment (billed separately)", amount: 300 },
    ]);
    expect(b.rounded).toBe(false);
  });

  it("shows a gap it can't explain as a labelled difference", () => {
    const b = billBreakdown(iescoBill({ current_bill: 31000, payable_within_due_date: 51300 }))!;
    expect(b.parts.at(-1)).toEqual({ key: "other", label: "Other amounts (difference)", amount: 1000 });
  });

  it("sums the lines when no total is printed", () => {
    const b = billBreakdown(iescoBill({ total_charges: null, total_taxes: null }))!;
    expect(b.parts.map((p) => p.amount)).toEqual([25000, 5000]);
  });

  it("returns null when there's nothing to break down", () => {
    expect(billBreakdown(iescoBill({ current_bill: null, total_charges: null, charges: [], total_taxes: null, taxes: [] }))).toBeNull();
  });

  it("never adds a difference when the current bill is missing", () => {
    const b = billBreakdown(iescoBill({ current_bill: null }))!;
    expect(b.currentBill).toBeNull();
    expect(b.parts.map((p) => p.key)).toEqual(["charges", "taxes"]);
    expect(b.adjustments).toEqual([]);
  });
});
