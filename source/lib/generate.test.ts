import { describe, expect, it } from "vitest";
import { buildLevel1Csv, buildLevel2Csv, cacheIsFresh, matchBillImages, questionIdFor } from "./generate";
import type { Level1 } from "./schema";

const level1 = (over: Partial<Level1> = {}): Level1 => ({
  provider: "KE",
  tariff: "A-1a",
  sanctioned_load_kw: 1,
  bill_month: "2025-10",
  reading_date: "2025-10-20",
  issue_date: "2025-10-22",
  due_date: "2025-11-05",
  previous_reading: 100,
  current_reading: 200,
  units_consumed: 100,
  charges: [{ type: "energy", amount: 1000 }],
  total_charges: 1000,
  taxes: [],
  total_taxes: 170,
  current_bill: 1170,
  arrears: null,
  payable_within_due_date: 1170,
  payable_after_due_date: 1287,
  ...over,
});

describe("matchBillImages", () => {
  it("matches each bill_id to the image with that base name", () => {
    const r = matchBillImages(["KESC_0002", "IESCO_0002"], ["IESCO_0002.jpg", "KESC_0002.png", ".DS_Store", "notes.txt"]);
    expect(r).toEqual({ found: { KESC_0002: "KESC_0002.png", IESCO_0002: "IESCO_0002.jpg" }, missing: [], ambiguous: [] });
  });

  it("accepts upper-case and other image extensions", () => {
    const r = matchBillImages(["A", "B", "C"], ["A.JPG", "B.jpeg", "C.webp"]);
    expect(r.found).toEqual({ A: "A.JPG", B: "B.jpeg", C: "C.webp" });
  });

  it("reports bills with no image and bills with several", () => {
    const r = matchBillImages(["A", "B", "C"], ["A.png", "B.png", "B.jpg", "A_old.png"]);
    expect(r.found).toEqual({ A: "A.png" });
    expect(r.missing).toEqual(["C"]);
    expect(r.ambiguous).toEqual([{ bill_id: "B", files: ["B.jpg", "B.png"] }]);
  });

  it("ignores non-image files with a matching name", () => {
    expect(matchBillImages(["A"], ["A.json"]).missing).toEqual(["A"]);
  });
});

describe("cacheIsFresh", () => {
  const current = { imageSha256: "abc", prompts: { extract: "3", reread: "1" }, models: { extract: "m1", verify: "m2" } };

  it("is fresh when image, prompt versions and models all match", () => {
    expect(cacheIsFresh(current, structuredClone(current))).toBe(true);
  });

  it("is stale when the image changed", () => {
    expect(cacheIsFresh({ ...current, imageSha256: "def" }, current)).toBe(false);
  });

  it("is stale when a prompt version changed", () => {
    expect(cacheIsFresh({ ...current, prompts: { extract: "2", reread: "1" } }, current)).toBe(false);
  });

  it("is stale when a model changed", () => {
    expect(cacheIsFresh({ ...current, models: { extract: "m1", verify: "other" } }, current)).toBe(false);
  });

  it("is stale when there is no saved key", () => {
    expect(cacheIsFresh(undefined, current)).toBe(false);
  });
});

describe("buildLevel1Csv", () => {
  const template = "bill_id,json\nKESC_0002,\nIESCO_0002,\n";

  it("fills one-line JSON in template order with every field present", () => {
    const csv = buildLevel1Csv(template, { IESCO_0002: level1({ provider: "IESCO" }), KESC_0002: level1() });
    const lines = csv.trim().split("\n");
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe("bill_id,json");
    expect(lines[1].startsWith("KESC_0002,")).toBe(true);
    expect(lines[2].startsWith("IESCO_0002,")).toBe(true);
    expect(lines[2]).toContain('""provider"":""IESCO""');
  });

  it("keeps nulls and numbers as JSON nulls and numbers", () => {
    const csv = buildLevel1Csv("bill_id,json\nKESC_0002,\n", { KESC_0002: level1({ arrears: null, total_taxes: 170 }) });
    expect(csv).toContain('""arrears"":null');
    expect(csv).toContain('""total_taxes"":170');
  });

  it("throws when a bill in the template has no result", () => {
    expect(() => buildLevel1Csv(template, { KESC_0002: level1() })).toThrow(/IESCO_0002/);
  });

  it("throws when a result doesn't match the Level 1 schema", () => {
    const bad = { ...level1(), extra: 1 } as unknown as Level1;
    expect(() => buildLevel1Csv(template, { KESC_0002: bad, IESCO_0002: level1() })).toThrow(/KESC_0002/);
  });
});

describe("Level 2 helpers", () => {
  const template = [
    "bill_id,question_id,question,answer",
    "A,Q1,Is this a net-metered (solar) connection or a standard connection? How did you tell?,",
    'A,Q3,"How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?",',
  ].join("\n") + "\n";

  it("questionIdFor maps template rows to the standard calculators, checking the text", () => {
    expect(questionIdFor({ question_id: "Q3", question: "How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?" })).toBe("Q3");
    expect(() => questionIdFor({ question_id: "Q3", question: "Something else?" })).toThrow(/doesn't match/);
    expect(() => questionIdFor({ question_id: "Q99", question: "?" })).toThrow(/Unknown/);
  });

  it("buildLevel2Csv fills every answer and validates", () => {
    const csv = buildLevel2Csv(template, (row) => `Answer for ${row.bill_id}/${row.question_id}, with "quotes".`);
    expect(csv).toContain('"Answer for A/Q1, with ""quotes"".');
    expect(() => buildLevel2Csv(template, () => "")).toThrow(/empty/);
  });
});
