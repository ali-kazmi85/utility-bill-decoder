import { describe, expect, it } from "vitest";
import { fillLevel1, fillLevel2, parseCsv, validateLevel1Csv, validateLevel2Csv } from "./csv";
import { level1Kesc0008 } from "./fixtures/raw-kesc-0008";

const L1_TEMPLATE = "bill_id,json\nKESC_0008,\nIESCO_0004,\n";
const L2_TEMPLATE = [
  "bill_id,question_id,question,answer",
  "KESC_0008,Q1,How much of my bill is taxes?,",
  'KESC_0008,Q2,"How much fuel adjustment (FPA or FCA), and for which month?",',
  "IESCO_0004,Q1,How much of my bill is taxes?,",
  "",
].join("\n");

const json1 = JSON.stringify(level1Kesc0008);
const json2 = JSON.stringify({ ...level1Kesc0008, provider: "IESCO", tariff: 'A-1a(01) "x"' });

describe("fillLevel1", () => {
  const out = fillLevel1(L1_TEMPLATE, { KESC_0008: json1, IESCO_0004: json2 });

  it("keeps the header and template row order", () => {
    const { columns, rows } = parseCsv(out);
    expect(columns).toEqual(["bill_id", "json"]);
    expect(rows.map((r) => r.bill_id)).toEqual(["KESC_0008", "IESCO_0004"]);
  });

  it("doubles quotation marks inside the quoted cell, one line per row", () => {
    const lines = out.trimEnd().split("\n");
    expect(lines).toHaveLength(3);
    expect(lines[1]).toBe(`KESC_0008,"${json1.replaceAll('"', '""')}"`);
    expect(lines[1].startsWith('KESC_0008,"{""provider"":""KE"",""tariff"":""A1-R"",')).toBe(true);
  });

  it("round-trips the JSON exactly", () => {
    const { rows } = parseCsv(out);
    expect(rows[0].json).toBe(json1);
    expect(JSON.parse(rows[1].json).tariff).toBe('A-1a(01) "x"');
  });

  it("refuses to leave a cell empty", () => {
    expect(() => fillLevel1(L1_TEMPLATE, { KESC_0008: json1 })).toThrow(/IESCO_0004/);
    expect(() => fillLevel1(L1_TEMPLATE, { KESC_0008: json1, IESCO_0004: " " })).toThrow(/IESCO_0004/);
  });

  it("refuses multi-line JSON", () => {
    expect(() =>
      fillLevel1(L1_TEMPLATE, { KESC_0008: JSON.stringify(level1Kesc0008, null, 2), IESCO_0004: json2 }),
    ).toThrow(/single line/);
  });

  it("validates as a correct Level 1 file", () => {
    expect(validateLevel1Csv(out, L1_TEMPLATE)).toEqual([]);
  });
});

describe("fillLevel2", () => {
  const answers: Record<string, string> = {
    "KESC_0008/Q1": "Taxes total PKR 569.62, about 16.6%.",
    "KESC_0008/Q2": 'PKR 125.27 for Feb 2026, shown as "FCA".',
    "IESCO_0004/Q1": "Taxes are PKR 498.\nLine two, in Urdu: بجلی",
  };
  const out = fillLevel2(L2_TEMPLATE, (row) => answers[`${row.bill_id}/${row.question_id}`]);

  it("keeps bill_id, question_id and question unchanged and fills answers", () => {
    const { columns, rows } = parseCsv(out);
    const template = parseCsv(L2_TEMPLATE).rows;
    expect(columns).toEqual(["bill_id", "question_id", "question", "answer"]);
    const fixed = ({ bill_id, question_id, question }: Record<string, string>) => ({ bill_id, question_id, question });
    expect(rows.map(fixed)).toEqual(template.map(fixed));
    expect(rows.map((r) => r.answer)).toEqual(Object.values(answers));
  });

  it("round-trips UTF-8, quotes and commas", () => {
    expect(parseCsv(out).rows[2].answer).toContain("بجلی");
    expect(out).toContain('"PKR 125.27 for Feb 2026, shown as ""FCA""."');
  });

  it("refuses empty answers", () => {
    expect(() => fillLevel2(L2_TEMPLATE, () => "")).toThrow(/KESC_0008\/Q1/);
  });

  it("validates as a correct Level 2 file", () => {
    expect(validateLevel2Csv(out, L2_TEMPLATE)).toEqual([]);
  });
});

describe("validators", () => {
  it("report row-order, empty-cell and JSON problems", () => {
    const swapped = "bill_id,json\nIESCO_0004,{}\nKESC_0008,\n";
    const problems = validateLevel1Csv(swapped, L1_TEMPLATE);
    expect(problems.join("\n")).toMatch(/row 1.*IESCO_0004.*KESC_0008/);
    expect(problems.join("\n")).toMatch(/empty/);
  });

  it("report missing Level 1 fields and non-numeric numbers", () => {
    const missing: Partial<typeof level1Kesc0008> = { ...level1Kesc0008 };
    delete missing.payable_after_due_date;
    const bad = fillLevel1(L1_TEMPLATE, {
      KESC_0008: JSON.stringify(missing),
      IESCO_0004: JSON.stringify({ ...level1Kesc0008, current_bill: "3430" }),
    });
    const problems = validateLevel1Csv(bad, L1_TEMPLATE).join("\n");
    expect(problems).toMatch(/KESC_0008.*payable_after_due_date/);
    expect(problems).toMatch(/IESCO_0004.*current_bill/);
  });

  it("report row-count and changed question text", () => {
    const changed = L2_TEMPLATE.replace("How much of my bill is taxes?,", "Edited?,answer");
    const problems = validateLevel2Csv(changed, L2_TEMPLATE).join("\n");
    expect(problems).toMatch(/question/);
    expect(validateLevel2Csv("bill_id,question_id,question,answer\n", L2_TEMPLATE).join("\n")).toMatch(/rows/);
  });
});
