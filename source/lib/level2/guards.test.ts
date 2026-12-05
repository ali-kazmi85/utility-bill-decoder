import { describe, expect, it } from "vitest";
import { computeFacts } from "./calculators";
import { iescoBill, kesc0008 } from "./fixtures";
import { allowedNumbers, checkAnswer, numbersIn } from "./guards";

describe("numbersIn", () => {
  it("reads amounts, decimals, percentages and grouped numbers", () => {
    expect(numbersIn("PKR 3,430.24 is 16.6% of 1,204 units; -5.4 below")).toEqual([3430.24, 16.6, 1204, 5.4]);
  });

  it("treats 2.0 and 2 as the same number", () => {
    expect(numbersIn("2.0 and 2.50")).toEqual([2, 2.5]);
  });
});

describe("allowedNumbers", () => {
  it("includes every number in the facts, the draft and the question", () => {
    const f = computeFacts(kesc0008(), "Q6");
    const allowed = allowedNumbers(f);
    for (const n of [156.4, 151, 5.4, 3.5, 156, 2025, 2026, 12, 13]) expect(allowed.has(n)).toBe(true);
  });
});

describe("checkAnswer", () => {
  const f = computeFacts(kesc0008(), "Q6");

  it("passes an answer that only uses facts", () => {
    expect(checkAnswer("Your 12-month average is 156.4 units; this month's 151 units are 5.4 (3.5%) below it.", f)).toEqual([]);
  });

  it("flags invented numbers", () => {
    expect(checkAnswer("Your average is 157 units.", f)).toEqual([expect.stringMatching(/157/)]);
  });

  it("flags empty answers", () => {
    expect(checkAnswer("  ", f)).toEqual([expect.stringMatching(/empty/)]);
  });

  it("flags personal identifiers", () => {
    const g = computeFacts(iescoBill(), "Q1");
    expect(checkAnswer("Your reference number is shown at the top.", g).length).toBeGreaterThan(0);
    expect(checkAnswer("CNIC 35202-1234567-1 is on file.", g).length).toBeGreaterThan(0);
    expect(checkAnswer("Account 0412345678901 is standard.", g).length).toBeGreaterThan(0);
  });

  it("flags non-English (Urdu) script", () => {
    expect(checkAnswer("یہ ایک عام کنکشن ہے", computeFacts(iescoBill(), "Q1")).length).toBeGreaterThan(0);
  });

  it("every draft passes its own guards", () => {
    const ids = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "Q9", "Q10", "Q11", "Q12"] as const;
    for (const bill of [kesc0008(), iescoBill()]) {
      for (const id of ids) {
        const facts = computeFacts(bill, id);
        expect(checkAnswer(facts.draft, facts), `${id}`).toEqual([]);
      }
    }
  });
});
