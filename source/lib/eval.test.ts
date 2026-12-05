import { describe, expect, it } from "vitest";
import { compareValue, scoreBill, summarise, type Golden } from "./eval";
import { level1Kesc0008 } from "./fixtures/raw-kesc-0008";
import type { Level1 } from "./schema";

const actual = (patch: Partial<Level1> = {}): Level1 => ({ ...(level1Kesc0008 as Level1), ...patch });
const golden = (patch: Partial<Golden> = {}): Golden => ({
  bill_id: "KESC_0008",
  image: "context/train/bills/KESC_0008.png",
  level1: level1Kesc0008 as Level1,
  ...patch,
});

describe("compareValue", () => {
  it("matches numbers exactly, allowing only float noise", () => {
    expect(compareValue(3430.24, 3430.24)).toBe(true);
    expect(compareValue(3430.24, 3430.2400000001)).toBe(true);
    expect(compareValue(3430.24, 3430)).toBe(false);
    expect(compareValue(0, null)).toBe(false);
  });

  it("treats null as a value: a correct null matches", () => {
    expect(compareValue(null, null)).toBe(true);
    expect(compareValue(null, 5)).toBe(false);
  });

  it("matches strings exactly", () => {
    expect(compareValue("A1-R", "A1-R")).toBe(true);
    expect(compareValue("A-1a(01)", "A-1A(01)")).toBe(false);
  });

  it("matches line-item lists as multisets of (type, amount), ignoring order", () => {
    const a = [
      { type: "energy", amount: 1 },
      { type: "energy", amount: 2 },
    ];
    expect(compareValue(a, [...a].reverse())).toBe(true);
    expect(compareValue(a, [a[0]])).toBe(false);
    expect(compareValue(a, [a[0], a[0]])).toBe(false);
    expect(compareValue([], [])).toBe(true);
  });
});

describe("scoreBill", () => {
  it("scores a perfect extraction as all correct", () => {
    const s = scoreBill(golden(), actual());
    expect(s.total).toBe(18);
    expect(s.correct).toBe(18);
    expect(s.mismatches).toEqual([]);
  });

  it("lists each mismatched field with expected and actual values", () => {
    const s = scoreBill(golden(), actual({ payable_after_due_date: 3574, arrears: null }));
    expect(s.correct).toBe(16);
    expect(s.mismatches.map((m) => m.field).sort()).toEqual(["arrears", "payable_after_due_date"]);
    expect(s.mismatches.find((m) => m.field === "arrears")).toMatchObject({ expected: -0.53, actual: null });
  });

  it("explains list mismatches as missing and extra items", () => {
    const charges = (level1Kesc0008 as Level1).charges.filter((c) => c.type !== "fpa");
    const s = scoreBill(golden(), actual({ charges: [...charges, { type: "other", amount: 125.27 }] }));
    const m = s.mismatches.find((x) => x.field === "charges");
    expect(m?.missing).toEqual([{ type: "fpa", amount: 125.27 }]);
    expect(m?.extra).toEqual([{ type: "other", amount: 125.27 }]);
  });

  it("scores only the fields a partial golden file labels", () => {
    const partial = { provider: "KE", units_consumed: 151 } as Partial<Level1>;
    const s = scoreBill(golden({ level1: partial }), actual({ tariff: "wrong" }));
    expect(s.total).toBe(2);
    expect(s.correct).toBe(2);
  });

  it("scores history months, net-metering flag and FPA month when the golden labels them", () => {
    const s = scoreBill(
      golden({
        level1: {},
        extra: {
          net_metered: false,
          fpa_month: "2026-02",
          history: [
            { month: "2025-07", units: 239 },
            { month: "2026-03", billed_amount: 2577.31, payment: 2577 },
          ],
        },
      }),
      actual(),
      {
        net_metered: false,
        fpa_month: "2026-01",
        history: [
          { month: "2025-07", units: 239, billed_amount: null, payment: null },
          { month: "2026-03", units: 115, billed_amount: 2577.31, payment: 2500 },
        ],
      },
    );
    // net_metered ✓, fpa_month ✗, history 2025-07.units ✓, 2026-03.billed_amount ✓, 2026-03.payment ✗
    expect(s.total).toBe(5);
    expect(s.correct).toBe(3);
    expect(s.mismatches.map((m) => m.field).sort()).toEqual(["extra.fpa_month", "history.2026-03.payment"]);
  });

  it("counts a missing history month as wrong for each labelled column", () => {
    const s = scoreBill(
      golden({ level1: {}, extra: { history: [{ month: "2025-07", units: 239, payment: 100 }] } }),
      actual(),
      { net_metered: false, fpa_month: null, history: [] },
    );
    expect(s.total).toBe(2);
    expect(s.correct).toBe(0);
  });
});

describe("summarise", () => {
  it("reports accuracy per field and per bill", () => {
    const a = scoreBill(golden(), actual());
    const b = scoreBill(golden({ bill_id: "X" }), actual({ arrears: 1 }));
    const sum = summarise([a, b]);
    expect(sum.overall).toEqual({ correct: 35, total: 36 });
    expect(sum.byField.arrears).toEqual({ correct: 1, total: 2 });
    expect(sum.byBill.X).toEqual({ correct: 17, total: 18 });
  });
});
