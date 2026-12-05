import { describe, expect, it } from "vitest";
import { buildStatements, formatAmount, plantError } from "./decide";
import { level1Kesc0008 as fixture } from "./fixtures/raw-kesc-0008";
import { Level1 } from "./schema";

const level1Kesc0008 = Level1.parse(fixture);

describe("formatAmount", () => {
  it("prints amounts the way bills do", () => {
    expect(formatAmount(3430.24)).toBe("3,430.24");
    expect(formatAmount(3430)).toBe("3,430");
    expect(formatAmount(20)).toBe("20");
    expect(formatAmount(663.5)).toBe("663.50");
  });
});

describe("plantError", () => {
  it("digit: changes exactly one digit of a number", () => {
    expect(plantError(3430.24, "digit")).toBe(3530.24);
    expect(plantError(8819, "digit")).toBe(8919);
    expect(plantError(151, "digit")).toBe(161);
    expect(plantError(-0.53, "digit")).toBe(-0.63);
  });

  it("swap: swaps two adjacent different digits, or changes the last digit if none differ", () => {
    expect(plantError(3430.24, "swap")).toBe(3430.42);
    expect(plantError(8970, "swap")).toBe(8907);
    expect(plantError(20, "swap")).toBe(2);
    expect(plantError(3333, "swap")).toBe(3334);
  });

  it("never returns the original value", () => {
    for (const v of [1, 9, 99, 100, 3430.24, 0.53, 2860.62, 7, 11]) {
      expect(plantError(v, "digit")).not.toBe(v);
      expect(plantError(v, "swap")).not.toBe(v);
    }
  });

  it("dates: digit moves the day by one, swap moves the month by one", () => {
    expect(plantError("2026-04-21", "digit")).toBe("2026-04-22");
    expect(plantError("2026-04-30", "digit")).toBe("2026-04-29");
    expect(plantError("2026-04-21", "swap")).toBe("2026-05-21");
    expect(plantError("2026-12-21", "swap")).toBe("2026-11-21");
    expect(plantError("2026-04", "swap")).toBe("2026-05");
  });
});

describe("buildStatements", () => {
  const s = buildStatements(level1Kesc0008);

  it("makes one statement per value that is printed, skipping nulls and text fields", () => {
    const fields = s.map((x) => x.field);
    expect(fields).toContain("current_bill");
    expect(fields).toContain("due_date");
    expect(fields).not.toContain("provider");
    expect(fields).not.toContain("tariff");
    expect(new Set(fields).size).toBe(fields.length);
  });

  it("includes each charge and tax line amount", () => {
    expect(s.filter((x) => x.field.startsWith("charges[")).length).toBe(level1Kesc0008.charges.length);
    expect(s.filter((x) => x.field.startsWith("taxes[")).length).toBe(level1Kesc0008.taxes.length);
  });

  it("writes values as printed", () => {
    expect(s.find((x) => x.field === "current_bill")!.text).toContain("3,430.24");
    expect(s.find((x) => x.field === "due_date")!.text).toContain("21 April 2026");
    expect(s.find((x) => x.field === "arrears")!.text).toMatch(/0\.53.*credit/);
  });

  it("can state a planted value instead of the true one", () => {
    const planted = buildStatements(level1Kesc0008, "digit");
    expect(planted.find((x) => x.field === "current_bill")!.text).toContain("3,530.24");
    expect(planted.find((x) => x.field === "current_bill")!.value).toBe(3530.24);
  });
});
