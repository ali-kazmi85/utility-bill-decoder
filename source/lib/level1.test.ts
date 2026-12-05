import { describe, expect, it } from "vitest";
import { normaliseExtraction } from "./bill";
import { level1Kesc0008, rawKesc0008 } from "./fixtures/raw-kesc-0008";
import { projectLevel1, toLevel1Json } from "./level1";
import { LEVEL1_KEYS, type Bill, type RawExtraction } from "./schema";

const bill = (overrides: Partial<RawExtraction> = {}): Bill =>
  normaliseExtraction({ ...structuredClone(rawKesc0008), ...overrides });

describe("projectLevel1", () => {
  it("matches the guide's KESC_0008 example", () => {
    expect(projectLevel1(bill())).toEqual(level1Kesc0008);
  });

  it("has every field, in the guide's order", () => {
    expect(Object.keys(projectLevel1(bill()))).toEqual(LEVEL1_KEYS);
  });

  it("keeps every field present as null when unavailable", () => {
    const empty = bill({
      tariff: null,
      sanctioned_load_kw: null,
      bill_month: null,
      reading_date: null,
      issue_date: null,
      due_date: null,
      previous_reading: null,
      current_reading: null,
      units_consumed: null,
      charges: [],
      total_charges: null,
      taxes: [],
      total_taxes: null,
      current_bill: null,
      arrears: null,
      payable_within_due_date: null,
      late_payable_amounts: [],
    });
    const out = projectLevel1(empty);
    expect(Object.keys(out)).toEqual(LEVEL1_KEYS);
    expect(out.charges).toEqual([]);
    expect(out.taxes).toEqual([]);
    expect(out.payable_after_due_date).toBeNull();
    expect(JSON.parse(toLevel1Json(empty))).toEqual(out);
  });

  it("uses the highest late amount for payable_after_due_date", () => {
    const out = projectLevel1(
      bill({
        late_payable_amounts: [
          { label: "After 12-OCT-26", amount: "3812" },
          { label: "Till 12-OCT-26", amount: "3674" },
          { label: "blank", amount: null },
        ],
      }),
    );
    expect(out.payable_after_due_date).toBe(3812);
  });

  it("drops labels from charges and taxes", () => {
    const out = projectLevel1(bill());
    expect(out.charges[0]).toEqual({ type: "fixed", amount: 900 });
    expect(out.taxes[0]).toEqual({ type: "electricity_duty", amount: 29.41 });
  });

  const touRows: RawExtraction["registers"] = [
    { direction: "import", band: "peak", label: "Energy - Peak", previous: "8", present: "56", units: "48", inferred: false },
    { direction: "import", band: "off_peak", label: "Energy - Off Peak", previous: "36", present: "274", units: "238", inferred: false },
  ];

  it("copies the off-peak row on a time-of-use bill (import registers only, record 008)", () => {
    const out = projectLevel1(bill({ registers: touRows, previous_reading: "8", current_reading: "56", units_consumed: "286" }));
    expect(out.previous_reading).toBe(36);
    expect(out.current_reading).toBe(274);
    expect(out.units_consumed).toBe(286);
  });

  it("nulls the readings on a net-metered time-of-use bill but keeps printed units", () => {
    const out = projectLevel1(
      bill({
        registers: touRows,
        net_metering_evidence: [{ kind: "net_metering_text", text: "NET METERING CONNECTION" }],
        units_consumed: "901",
      }),
    );
    expect(out.previous_reading).toBeNull();
    expect(out.current_reading).toBeNull();
    expect(out.units_consumed).toBe(901);
  });

  it("nulls the readings when any register is export or net", () => {
    const out = projectLevel1(
      bill({
        registers: [
          touRows[1],
          { direction: "export", band: "off_peak", label: "EXP (O)", previous: "100", present: "300", units: "200", inferred: false },
        ],
      }),
    );
    expect(out.previous_reading).toBeNull();
    expect(out.current_reading).toBeNull();
  });

  it("nulls the readings when several registers have no off-peak row", () => {
    const out = projectLevel1(bill({ registers: [{ ...touRows[0] }, { ...touRows[0], label: "Energy - Peak 2" }] }));
    expect(out.previous_reading).toBeNull();
  });

  it("nulls the readings when the meter was changed", () => {
    const out = projectLevel1(bill({ meter_change: { detected: true, mco_date: null } }));
    expect(out.previous_reading).toBeNull();
    expect(out.current_reading).toBeNull();
  });

  it("keeps units_consumed null when blank, never computing it from readings", () => {
    const out = projectLevel1(bill({ units_consumed: null }));
    expect(out.units_consumed).toBeNull();
    expect(out.previous_reading).toBe(8819);
  });
});

describe("toLevel1Json", () => {
  it("is a single line with numbers as numbers", () => {
    const json = toLevel1Json(bill());
    expect(json).not.toMatch(/\n/);
    expect(json).toMatch(/^\{"provider":"KE","tariff":"A1-R","sanctioned_load_kw":3,/);
    expect(json).toContain('"arrears":-0.53');
  });
});
