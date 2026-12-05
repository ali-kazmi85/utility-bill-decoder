import { describe, expect, it } from "vitest";
import { parseAmount, parseDate, parseMonth, parseNumber } from "./normalise";

describe("parseAmount", () => {
  it.each([
    ["Rs. 19,964", 19964],
    ["Rs.3,574", 3574],
    ["3,430.24", 3430.24],
    ["2577.00", 2577],
    ["38209CR", -38209],
    ["38,209 CR", -38209],
    ["38209 Cr.", -38209],
    ["Rs. -0.53", -0.53],
    ["-2,577.00", -2577],
    ["(1,234.50)", -1234.5],
    ["1,234 DR", 1234],
    ["PKR 500", 500],
    ["0", 0],
    ["0.00", 0],
    ["  267 ", 267],
  ])("%s → %s", (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it.each([null, undefined, "", "  ", "-", "—", "N/A", "abc", "1,2,3x", "12-34"])(
    "%s → null",
    (text) => {
      expect(parseAmount(text)).toBeNull();
    },
  );

  it("never rounds", () => {
    expect(parseAmount("520.21")).toBe(520.21);
    expect(parseAmount("0.3504")).toBe(0.3504);
  });
});

describe("parseNumber", () => {
  it.each([
    ["3", 3],
    ["3 KW", 3],
    ["5.00 kW", 5],
    ["8,970", 8970],
    ["151 units", 151],
    ["-812", -812],
  ])("%s → %s", (text, expected) => {
    expect(parseNumber(text)).toBe(expected);
  });

  it.each([null, "", "-", "x", "1.2.3"])("%s → null", (text) => {
    expect(parseNumber(text)).toBeNull();
  });
});

describe("parseDate", () => {
  it.each([
    ["22nd Sep 2026", "2026-09-22"],
    ["21st Apr 2026", "2026-04-21"],
    ["1st Jan 2026", "2026-01-01"],
    ["3rd Mar 2026", "2026-03-03"],
    ["07-Apr-2026", "2026-04-07"],
    ["03-Apr-26", "2026-04-03"],
    ["08 OCT 26", "2026-10-08"],
    ["25 SEP 26", "2026-09-25"],
    ["12-OCT-26", "2026-10-12"],
    ["2026-09-22", "2026-09-22"],
    ["22/09/2026", "2026-09-22"],
    ["22-09-2026", "2026-09-22"],
    ["22.09.26", "2026-09-22"],
    ["Sep 22, 2026", "2026-09-22"],
    ["September 22 2026", "2026-09-22"],
  ])("%s → %s", (text, expected) => {
    expect(parseDate(text)).toBe(expected);
  });

  it.each([null, "", "-", "Apr 2026", "31-Feb-2026", "32/01/2026", "22/13/2026", "hello"])(
    "%s → null",
    (text) => {
      expect(parseDate(text)).toBeNull();
    },
  );
});

describe("parseMonth", () => {
  it.each([
    ["MAR 2026", "2026-03"],
    ["Apr-26", "2026-04"],
    ["SEP 26", "2026-09"],
    ["Sep25", "2025-09"],
    ["Mar26", "2026-03"],
    ["03/26", "2026-03"],
    ["03/2026", "2026-03"],
    ["2026-03", "2026-03"],
    ["September 2026", "2026-09"],
    ["Feb-26", "2026-02"],
  ])("%s → %s", (text, expected) => {
    expect(parseMonth(text)).toBe(expected);
  });

  it.each([null, "", "13/26", "Foo 2026", "2026"])("%s → null", (text) => {
    expect(parseMonth(text)).toBeNull();
  });
});
