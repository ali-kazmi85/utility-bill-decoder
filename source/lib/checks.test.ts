import { describe, expect, it } from "vitest";
import { normaliseExtraction } from "./bill";
import { detectLayout, factsFrom, failingFields, runChecks, type CheckFacts, type CheckId } from "./checks";
import { rawKesc0008 } from "./fixtures/raw-kesc-0008";
import { projectLevel1 } from "./level1";

const kesc0008 = (): CheckFacts => {
  const bill = normaliseExtraction(structuredClone(rawKesc0008));
  return factsFrom(bill, projectLevel1(bill));
};

/** Values as extracted from the IESCO_0004 training bill (AMI layout). */
const iescoAmi = (over: Partial<CheckFacts> = {}): CheckFacts => ({
  ...kesc0008(),
  provider: "IESCO",
  previous_reading: 9301,
  current_reading: 9459,
  units_consumed: 158,
  charges: [
    { type: "energy", amount: 6102 },
    { type: "subsidy", amount: -3332 },
  ],
  total_charges: 2770,
  taxes: [],
  total_taxes: 498,
  current_bill: 3267,
  arrears: 0,
  payable_within_due_date: 3535,
  payable_after_due_date: 3812,
  fpa_amount: 267,
  late_payment_surcharges: [139, 277],
  net_metered: false,
  ...over,
});

/** Older IESCO layout (research sample, 2025): current bill excludes the FPA lines. */
const olderIesco = (over: Partial<CheckFacts> = {}): CheckFacts => ({
  ...iescoAmi(),
  previous_reading: null,
  current_reading: null,
  units_consumed: null,
  charges: [
    { type: "fixed", amount: 1000 },
    { type: "fpa", amount: -22.78 },
  ],
  total_charges: 977.22,
  taxes: [{ type: "gst", amount: 210 }],
  total_taxes: 210,
  current_bill: 1215,
  arrears: null,
  payable_within_due_date: 1187,
  payable_after_due_date: 1287,
  fpa_amount: -28,
  late_payment_surcharges: [50, 100],
  net_metered: true,
  ...over,
});

const status = (f: CheckFacts) =>
  Object.fromEntries(runChecks(f).map((c) => [c.id, c.status])) as Record<CheckId, string>;

describe("detectLayout", () => {
  it("KE bills use the KE layout", () => expect(detectLayout(kesc0008())).toBe("ke"));
  it("IESCO/LESCO with only energy/subsidy lines and no tax lines is the AMI layout", () =>
    expect(detectLayout(iescoAmi())).toBe("ami"));
  it("IESCO/LESCO with itemised lines is the older layout", () => expect(detectLayout(olderIesco())).toBe("older"));
});

describe("runChecks on correct extractions", () => {
  it("KESC_0008: every check passes", () => {
    expect(status(kesc0008())).toEqual({
      charges_sum: "pass",
      taxes_sum: "pass",
      current_bill: "pass",
      payable_within: "pass",
      payable_after: "pass",
      readings: "pass",
      dates: "pass",
    });
  });

  it("IESCO AMI: passes with ±1 rounding and the FPA added to the grand total", () => {
    expect(status(iescoAmi())).toMatchObject({
      charges_sum: "pass",
      taxes_sum: "skip", // only a combined figure is printed
      current_bill: "pass", // 2770 + 498 = 3268 vs 3267
      payable_within: "pass", // 3267 + 267 + 0 = 3534 vs 3535
      payable_after: "pass",
      readings: "pass",
    });
  });

  it("LESCO AMI without FPA: grand total = current bill + arrears", () => {
    const f = iescoAmi({
      provider: "LESCO",
      charges: [{ type: "energy", amount: 3777.49 }],
      total_charges: 3777.49,
      total_taxes: 1723.51,
      current_bill: 5501,
      arrears: 39411,
      payable_within_due_date: 44912,
      payable_after_due_date: 45263,
      late_payment_surcharges: [176, 351],
      fpa_amount: null,
    });
    expect(status(f)).toMatchObject({ current_bill: "pass", payable_within: "pass", payable_after: "pass" });
  });

  it("older layout: current bill may exclude the FPA; payable adds it back", () => {
    expect(status(olderIesco())).toMatchObject({
      charges_sum: "pass",
      taxes_sum: "pass",
      current_bill: "pass",
      payable_within: "pass",
      payable_after: "pass",
      readings: "skip",
    });
  });

  it("KE net-metered bill: payable check is skipped (amount due comes from the benefit box)", () => {
    const f = { ...kesc0008(), net_metered: true, payable_within_due_date: 0, payable_after_due_date: 0, late_payment_surcharges: [] };
    expect(status(f)).toMatchObject({ payable_within: "skip", payable_after: "skip" });
  });
});

describe("runChecks catches misreads", () => {
  it("a transposed digit in a charge line fails the charges sum", () => {
    const f = kesc0008();
    f.charges[1] = { type: "energy", amount: 1045 };
    const r = runChecks(f).find((c) => c.id === "charges_sum")!;
    expect(r.status).toBe("fail");
    expect(r.fields).toEqual(["charges", "total_charges"]);
  });

  it("a wrong current bill fails both the current bill and payable checks", () => {
    const f = { ...kesc0008(), current_bill: 3480.24 };
    expect(failingFields(runChecks(f))).toEqual(
      new Set(["total_charges", "total_taxes", "current_bill", "arrears", "payable_within_due_date"]),
    );
  });

  it("the lower late amount instead of the highest fails the late check", () => {
    expect(status({ ...kesc0008(), payable_after_due_date: 3574 }).payable_after).toBe("fail");
  });

  it("readings that don't give the units fail", () => {
    expect(status({ ...kesc0008(), current_reading: 8907 }).readings).toBe("fail");
  });

  it("decimal readings (AMI meters) pass when units are the difference to a whole unit", () => {
    const ami = (previous_reading: number, current_reading: number, units_consumed: number) =>
      status({ ...kesc0008(), previous_reading, current_reading, units_consumed }).readings;
    expect(ami(5949.08, 6625.57, 676)).toBe("pass"); // 676.49
    expect(ami(1156.14, 1213.9, 58)).toBe("pass"); // 57.76
    expect(ami(1156.14, 1213.9, 57)).toBe("pass"); // truncated
    expect(ami(1156.14, 1213.9, 59)).toBe("fail");
    expect(ami(1156.14, 1213.9, 68)).toBe("fail");
  });

  describe("time-of-use bills (off-peak reading row, record 008)", () => {
    const tou = (over: Partial<CheckFacts>) =>
      status({ ...kesc0008(), previous_reading: 36, current_reading: 274, units_consumed: 286, register_units: [238, 48], ...over }).readings;

    it("pass when the readings give one row's units and the rows add up to the printed units", () => {
      expect(tou({})).toBe("pass");
    });

    it("pass with decimal register units that round to the printed total", () => {
      expect(tou({ previous_reading: 1, current_reading: 761, units_consumed: 901, register_units: [760.44, 140.5] })).toBe("pass");
    });

    it("fail when the readings don't match any row", () => {
      expect(tou({ current_reading: 284 })).toBe("fail");
    });

    it("fail when the rows don't add up to the printed units", () => {
      expect(tou({ units_consumed: 296 })).toBe("fail");
    });
  });

  it("factsFrom carries register units", () => {
    expect(kesc0008().register_units).toEqual([151]);
  });

  it("dates out of order fail", () => {
    expect(status({ ...kesc0008(), due_date: "2026-03-21" }).dates).toBe("fail");
    expect(status({ ...kesc0008(), bill_month: "2026-09" }).dates).toBe("fail");
  });

  it("checks with a missing input are skipped, not failed", () => {
    const f = { ...kesc0008(), total_charges: null, current_bill: null, units_consumed: null, due_date: null };
    expect(status(f)).toMatchObject({ charges_sum: "skip", current_bill: "skip", readings: "skip" });
    expect(status(f).dates).toBe("pass");
  });
});
