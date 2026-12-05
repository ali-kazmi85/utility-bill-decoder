import { describe, expect, it } from "vitest";
import type { Extraction } from "../extract";
import { iescoBill } from "../level2/fixtures";
import { projectLevel1 } from "../level1";
import type { VerifiedExtraction } from "../verify";
import { looksLikeBill, viewFromFirst, viewFromVerified } from "./view";

const bill = iescoBill();
const level1 = projectLevel1(bill);
const extraction = { raw: {} as Extraction["raw"], bill, level1, meta: {} as Extraction["meta"] } satisfies Extraction;

function verified(patch: Partial<VerifiedExtraction["reconciliation"]> = {}, meta: Partial<VerifiedExtraction["meta"]> = {}): VerifiedExtraction {
  return {
    level1,
    bill,
    first: extraction,
    second: extraction,
    reconciliation: {
      fields: [
        { field: "due_date", first: "2026-08-24", second: "2026-08-24", final: "2026-08-24", resolution: "agreed", confidence: "high" },
        { field: "arrears", first: 20000, second: 2000, final: null, resolution: "null", confidence: "low", note: "re-read matched neither" },
        { field: "total_taxes", first: 5000, second: 5000, final: 5000, resolution: "agreed", confidence: "medium" },
        { field: "charges", first: [], second: [], final: [], resolution: "kept_first", confidence: "low" },
      ],
      disputed: ["arrears"],
      checks: {
        first: [],
        second: [],
        final: [{ id: "current_bill", fields: ["current_bill"], status: "fail", detail: "charges + taxes ≠ current bill" }],
      },
      otherDisagreements: [
        { field: "history.2025-09.units", first: 550, second: 505, final: null, resolution: "null" },
        { field: "fpa.amount", first: 300, second: 30, final: 300, resolution: "reread" },
      ],
      ...patch,
    },
    rereads: [],
    meta: { verified: true, deskewDegrees: 0, ms: 1000, ...meta },
  };
}

describe("viewFromFirst", () => {
  it("is marked as the unverified first read", () => {
    const v = viewFromFirst(extraction);
    expect(v.stage).toBe("first");
    expect(v.verified).toBe(false);
    expect(v.level1).toEqual(level1);
    expect(v.flags).toEqual([]);
  });
});

describe("viewFromVerified", () => {
  const v = viewFromVerified(verified());

  it("keeps per-field confidence without the raw read values", () => {
    expect(v.fields.due_date).toEqual({ confidence: "high", resolution: "agreed", note: null });
    expect(v.fields.arrears?.confidence).toBe("low");
    expect(JSON.stringify(v.fields)).not.toMatch(/2000/);
  });

  it("flags blanked and unconfirmed values in plain words", () => {
    const fields = v.flags.map((f) => f.field);
    expect(fields).toContain("arrears");
    expect(fields).toContain("charges");
    expect(fields).toContain("history.2025-09.units");
    expect(fields).not.toContain("fpa.amount"); // settled by a re-read
    expect(fields).not.toContain("total_taxes"); // medium is not flagged
    const arrears = v.flags.find((f) => f.field === "arrears")!;
    expect(arrears.label).toBe("Arrears");
    expect(arrears.message).toMatch(/left blank/);
    expect(v.flags.find((f) => f.field === "history.2025-09.units")!.label).toBe("Units, September 2025");
  });

  it("lists failing checks", () => {
    expect(v.failedChecks).toEqual(["charges + taxes ≠ current bill"]);
  });

  it("explains when only one read succeeded", () => {
    const one = viewFromVerified(verified({}, { verified: false, error: "second read failed: timeout" }));
    expect(one.verified).toBe(false);
    expect(one.notice).toMatch(/only one read/i);
    expect(one.notice).not.toMatch(/timeout/);
  });
});

describe("looksLikeBill", () => {
  it("accepts a bill and rejects an empty read", () => {
    expect(looksLikeBill(level1)).toBe(true);
    const empty = { ...level1, bill_month: null, due_date: null, units_consumed: null, current_bill: null, payable_within_due_date: null };
    expect(looksLikeBill(empty)).toBe(false);
    expect(looksLikeBill({ ...empty, due_date: "2026-08-24" })).toBe(false);
    expect(looksLikeBill({ ...empty, due_date: "2026-08-24", current_bill: 10 })).toBe(true);
  });
});
