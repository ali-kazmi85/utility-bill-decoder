import { zodTextFormat } from "openai/helpers/zod";
import { describe, expect, it } from "vitest";
import { level1Kesc0008, rawKesc0008 } from "./fixtures/raw-kesc-0008";
import { Level1, LEVEL1_KEYS, RawExtraction } from "./schema";

describe("RawExtraction", () => {
  it("is accepted as an OpenAI strict structured-output schema", () => {
    const format = zodTextFormat(RawExtraction, "bill_extraction");
    expect(format.strict).toBe(true);
    // Strict mode: every object lists all its keys as required and forbids extras.
    const walk = (node: unknown): void => {
      if (!node || typeof node !== "object") return;
      const n = node as Record<string, unknown>;
      if (n.type === "object" && n.properties) {
        expect(n.additionalProperties).toBe(false);
        expect([...(n.required as string[])].sort()).toEqual(Object.keys(n.properties as object).sort());
      }
      Object.values(n).forEach(walk);
    };
    walk(format.schema);
  });

  it("accepts the KESC_0008 fixture", () => {
    expect(RawExtraction.safeParse(rawKesc0008).success).toBe(true);
  });
});

describe("Level1", () => {
  it("lists the guide's 18 fields in order", () => {
    expect(LEVEL1_KEYS).toEqual([
      "provider", "tariff", "sanctioned_load_kw", "bill_month", "reading_date", "issue_date",
      "due_date", "previous_reading", "current_reading", "units_consumed", "charges",
      "total_charges", "taxes", "total_taxes", "current_bill", "arrears",
      "payable_within_due_date", "payable_after_due_date",
    ]);
  });

  it("rejects missing fields, extra fields and quoted numbers", () => {
    const missing: Partial<typeof level1Kesc0008> = { ...level1Kesc0008 };
    delete missing.arrears;
    expect(Level1.safeParse(missing).success).toBe(false);
    expect(Level1.safeParse({ ...level1Kesc0008, extra: 1 }).success).toBe(false);
    expect(Level1.safeParse({ ...level1Kesc0008, current_bill: "3430.24" }).success).toBe(false);
    expect(Level1.safeParse({ ...level1Kesc0008, bill_month: "Apr-26" }).success).toBe(false);
  });
});
