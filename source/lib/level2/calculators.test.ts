import { describe, expect, it } from "vitest";
import { computeFacts, QUESTION_IDS, STANDARD_QUESTIONS, previousTwelve } from "./calculators";
import { iescoBill, kesc0008, netMeteredBill, history } from "./fixtures";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- test access to loosely typed values
const v = (bill: ReturnType<typeof kesc0008>, id: (typeof QUESTION_IDS)[number]) => computeFacts(bill, id).values as Record<string, any>;

describe("standard questions", () => {
  it("has the 12 questions from the template", () => {
    expect(QUESTION_IDS).toHaveLength(12);
    expect(STANDARD_QUESTIONS.Q1).toMatch(/net-metered/);
    expect(STANDARD_QUESTIONS.Q12).toMatch(/same units as last month/);
  });

  it("every calculator returns a non-empty draft for every fixture", () => {
    for (const bill of [kesc0008(), iescoBill(), netMeteredBill()]) {
      for (const id of QUESTION_IDS) {
        const f = computeFacts(bill, id);
        expect(f.question_id).toBe(id);
        expect(f.draft.trim().length).toBeGreaterThan(20);
      }
    }
  });
});

describe("previousTwelve (record 009: the 12 months before the bill month)", () => {
  it("drops KE's current-month column", () => {
    const w = previousTwelve(kesc0008());
    expect(w.map((h) => h.month)).toEqual([
      "2025-04", "2025-05", "2025-06", "2025-07", "2025-08", "2025-09",
      "2025-10", "2025-11", "2025-12", "2026-01", "2026-02", "2026-03",
    ]);
  });

  it("keeps all 12 IESCO months", () => {
    expect(previousTwelve(iescoBill())).toHaveLength(12);
  });

  it("falls back to the last 12 dated months when the bill month is unknown", () => {
    expect(previousTwelve(iescoBill({ bill_month: null }))).toHaveLength(12);
  });
});

describe("Q1 net metering", () => {
  it("standard connection: explains the absence of signs", () => {
    const f = computeFacts(kesc0008(), "Q1");
    expect(f.values.net_metered).toBe(false);
    expect(f.draft).toMatch(/standard/i);
    expect(f.draft).toMatch(/export/i);
  });

  it("net-metered: cites the evidence", () => {
    const f = computeFacts(netMeteredBill(), "Q1");
    expect(f.values.net_metered).toBe(true);
    expect(f.draft).toMatch(/NET METERING CONNECTION/);
  });

  it("time-of-use registers are not net metering", () => {
    const bill = kesc0008();
    bill.registers = [
      { direction: "import", band: "off_peak", label: "Energy - Off Peak", previous: 1, present: 2, units: 1, inferred: false },
      { direction: "import", band: "peak", label: "Energy - Peak", previous: 1, present: 2, units: 1, inferred: false },
    ];
    const f = computeFacts(bill, "Q1");
    expect(f.draft).toMatch(/peak/i);
    expect(f.values.net_metered).toBe(false);
  });
});

describe("Q2 highest month", () => {
  it("KESC_0008: July 2025, 239 units; the current month doesn't change it", () => {
    const x = v(kesc0008(), "Q2");
    expect(x.highest).toEqual([{ month: "July 2025", units: 239 }]);
    expect(x.current_month_is_higher).toBe(false);
  });

  it("notes when the bill month itself would be the highest", () => {
    const bill = iescoBill({ units_consumed: 900 });
    const f = computeFacts(bill, "Q2");
    expect(f.values.highest).toEqual([{ month: "August 2025", units: 700 }]);
    expect(f.values.current_month_is_higher).toBe(true);
    expect(f.draft).toMatch(/900/);
  });

  it("lists ties", () => {
    const bill = iescoBill({ history: history([["2025-08", 300], ["2025-09", 300], ["2025-10", 100]]) });
    expect(v(bill, "Q2").highest).toHaveLength(2);
  });

  it("says when no history is printed", () => {
    const f = computeFacts(iescoBill({ history: [] }), "Q2");
    expect(f.available).toBe(false);
    expect(f.draft).toMatch(/doesn't show|does not show/);
  });

  it("net-metered: says units are net billed units", () => {
    expect(computeFacts(netMeteredBill(), "Q2").draft).toMatch(/net/i);
  });
});

describe("Q3 fuel adjustment", () => {
  it("KE: FCA amount and month", () => {
    const f = computeFacts(kesc0008(), "Q3");
    expect(f.values.amount).toBe(125.27);
    expect(f.values.month).toBe("February 2026");
    expect(f.draft).toMatch(/PKR 125\.27/);
    expect(f.draft).toMatch(/February 2026/);
  });

  it("IESCO: billed separately and added to the amount payable", () => {
    const f = computeFacts(iescoBill(), "Q3");
    expect(f.values.amount).toBe(300);
    expect(f.values.billed_separately).toBe(true);
    expect(f.draft).toMatch(/June 2026/);
  });

  it("older LESCO: charge line and total with taxes both reported", () => {
    const bill = iescoBill({
      charges: [{ label: "FUEL PRICE ADJUSTMENT", type: "fpa", amount: 193.6 }],
      fpa: { amount: 231.5, month: "2026-02", month_text: "FEB-26" },
    });
    const f = computeFacts(bill, "Q3");
    expect(f.values.amount).toBe(231.5);
    expect(f.values.charge_line).toBe(193.6);
    expect(f.draft).toMatch(/193\.60/);
    expect(f.draft).toMatch(/231\.50/);
  });

  it("month not printed", () => {
    const f = computeFacts(iescoBill({ fpa: { amount: 300, month: null, month_text: null } }), "Q3");
    expect(f.draft).toMatch(/doesn't show which month|does not show which month/);
  });

  it("no fuel adjustment printed", () => {
    const f = computeFacts(netMeteredBill(), "Q3");
    expect(f.available).toBe(false);
  });
});

describe("Q4 late payment", () => {
  it("KESC_0008: both tiers, printed surcharges", () => {
    const x = v(kesc0008(), "Q4");
    expect(x.due_date).toBe("21 April 2026");
    expect(x.payable_within_due_date).toBe(3430);
    expect(x.tiers).toEqual([
      { label: "Amount Payable from 22-Apr - 24-Apr with 5% LPS", payable: 3574, surcharge: 143.03, surcharge_printed: true, surcharge_label: "Late Payment Surcharge (5%)" },
      { label: "Amount Payable after 24-Apr-26 with 10% LPS", payable: 3716, surcharge: 286.06, surcharge_printed: true, surcharge_label: "Late Payment Surcharge (10%)" },
    ]);
  });

  it("computes the surcharge as a difference when not printed", () => {
    const x = v(iescoBill({ late_payment_surcharges: [] }), "Q4");
    expect(x.tiers[0]).toMatchObject({ payable: 51800, surcharge: 1500, surcharge_printed: false });
  });

  it("nothing printed", () => {
    const f = computeFacts(iescoBill({ late_payable_amounts: [], late_payment_surcharges: [] }), "Q4");
    expect(f.available).toBe(false);
  });
});

describe("Q5 same month last year", () => {
  it("KESC_0008: 151 vs 141 in April 2025", () => {
    const x = v(kesc0008(), "Q5");
    expect(x).toMatchObject({ current_units: 151, last_year_month: "April 2025", last_year_units: 141, difference: 10, percent_change: 7.1, more: true });
  });

  it("IESCO: fewer units", () => {
    expect(v(iescoBill(), "Q5")).toMatchObject({ last_year_units: 700, difference: -100, percent_change: -14.3, more: false });
  });

  it("missing month last year", () => {
    const bill = iescoBill({ history: history([["2026-07", 500]]) });
    expect(computeFacts(bill, "Q5").available).toBe(false);
  });
});

describe("Q6 average", () => {
  it("KESC_0008", () => {
    expect(v(kesc0008(), "Q6")).toMatchObject({
      months_used: 12, average: 156.4, current_units: 151, difference: -5.4, percent_vs_average: -3.5, average_including_current: 156,
    });
  });

  it("IESCO", () => {
    expect(v(iescoBill(), "Q6")).toMatchObject({ average: 323.3, difference: 276.7, percent_vs_average: 85.6, average_including_current: 344.6 });
  });

  it("notes missing months", () => {
    const bill = iescoBill();
    bill.history[3].units = null;
    expect(v(bill, "Q6").months_used).toBe(11);
  });
});

describe("Q7 summer vs winter", () => {
  it("KESC_0008", () => {
    expect(v(kesc0008(), "Q7")).toMatchObject({
      summer_total: 639, summer_average: 213, winter_total: 308, winter_average: 102.7, difference_total: 331, difference_per_month: 110.3,
    });
  });

  it("IESCO: summer months span two years and are listed", () => {
    const x = v(iescoBill(), "Q7");
    expect(x.summer_months.map((m: { month: string }) => m.month)).toEqual(["August 2025", "June 2026", "July 2026"]);
    expect(x).toMatchObject({ summer_total: 1600, winter_total: 450, difference_total: 1150, difference_per_month: 383.3 });
  });
});

describe("Q8 payments", () => {
  it("KE: only 3 months of payments printed, all paid (rounding within PKR 1)", () => {
    const x = v(kesc0008(), "Q8");
    expect(x.months_with_amounts).toBe(3);
    expect(x.counts).toMatchObject({ paid_in_full: 3, unpaid: 0 });
    expect(x.months_not_shown).toBe(9);
  });

  it("IESCO: unpaid, partial and over-payments", () => {
    const x = v(iescoBill(), "Q8");
    expect(x.counts).toEqual({ paid_in_full: 7, paid_more: 1, partly_paid: 2, unpaid: 2, nothing_due: 0 });
    expect(x.unpaid_months).toEqual(["September 2025", "February 2026"]);
    expect(x.arrears).toBe(20000);
  });

  it("net-metered: credit months count as nothing due, not unpaid", () => {
    const x = v(netMeteredBill(), "Q8");
    expect(x.counts.nothing_due).toBe(4);
    expect(x.counts.unpaid).toBe(0);
  });
});

describe("Q9 last 3 months", () => {
  it("KESC_0008: Feb 88 → Mar 115 → Apr 151, up", () => {
    expect(v(kesc0008(), "Q9")).toMatchObject({ direction: "up", change: 63, percent_change: 71.6 });
  });

  it("mixed", () => {
    const bill = iescoBill({ units_consumed: 450 });
    expect(v(bill, "Q9")).toMatchObject({ direction: "mixed", change: 50 });
  });
});

describe("Q10 forecast", () => {
  it("KESC_0008: 12-month average, May 2025 as seasonal check", () => {
    const f = computeFacts(kesc0008(), "Q10");
    expect(f.estimate).toBe(true);
    expect(f.values).toMatchObject({ estimate_units: 156, next_month: "May 2026", same_month_last_year: { month: "May 2025", units: 138 } });
    expect(f.draft).toMatch(/estimate/i);
  });

  it("net-metered caveat", () => {
    expect(computeFacts(netMeteredBill(), "Q10").draft).toMatch(/solar/i);
  });
});

describe("Q11 monthly set-aside", () => {
  it("IESCO: average of the 12 printed bill amounts", () => {
    expect(v(iescoBill(), "Q11")).toMatchObject({ method: "average_billed", months_used: 12, monthly_amount: 19142 });
  });

  it("KE: cost per unit × 12-month average units", () => {
    expect(v(kesc0008(), "Q11")).toMatchObject({ method: "rate_times_units", cost_per_unit: 25.71, average_units: 156.4, monthly_amount: 4022 });
  });
});

describe("Q12 same units as this month", () => {
  it("KE: the current bill (FCA already inside)", () => {
    expect(v(kesc0008(), "Q12")).toMatchObject({ units: 151, estimate_amount: 3430, current_bill: 3430.24, fpa_separate: false });
  });

  it("IESCO: current bill + FPA billed separately", () => {
    expect(v(iescoBill(), "Q12")).toMatchObject({ units: 600, estimate_amount: 30300, fpa_separate: true });
  });

  it("current bill not printed", () => {
    expect(computeFacts(iescoBill({ current_bill: null }), "Q12").available).toBe(false);
  });
});

describe("carried-forward unpaid bills (IESCO history amounts include arrears)", () => {
  const carried = () =>
    iescoBill({
      arrears: 9000,
      history: history([
        ["2025-08", 300, 9000, 9000],
        ["2025-09", 300, 10000, 0],
        ["2025-10", 300, 21000, 21000],
        ["2025-11", 200, 6000, 0],
        ["2025-12", 200, 12500, null],
        ["2026-01", 200, 19000, 19000],
        ["2026-02", 200, 6000, 6000],
        ["2026-03", 200, 6000, 6000],
        ["2026-04", 200, 6000, 6000],
        ["2026-05", 300, 9000, 9000],
        ["2026-06", 300, 9000, 9000],
        ["2026-07", 300, 9000, 0],
      ]),
    });

  it("Q8: unpaid months cleared by a later, larger bill that was paid", () => {
    const x = v(carried(), "Q8");
    expect(x.cleared_later).toEqual([
      { month: "September 2025", cleared_in: "October 2025" },
      { month: "November 2025", cleared_in: "January 2026" },
      { month: "December 2025", cleared_in: "January 2026" },
    ]);
    expect(x.still_unpaid).toEqual(["July 2026"]);
    const f = computeFacts(carried(), "Q8");
    expect(f.draft).toMatch(/carried forward/);
    expect(f.draft).toMatch(/arrears of PKR 9,000/);
  });

  it("Q11: average of printed amounts, with a carry-forward caveat", () => {
    const f = computeFacts(carried(), "Q11");
    expect(f.values.method).toBe("average_billed");
    expect(f.values.includes_carried_forward).toBe(true);
    expect(f.draft).toMatch(/carried forward/);
  });

  it("no caveat when nothing was carried forward", () => {
    expect(v(kesc0008(), "Q8").cleared_later).toEqual([]);
    expect(computeFacts(iescoBill(), "Q11").values.includes_carried_forward).toBe(false);
  });
});

describe("Q4 label readability", () => {
  it("quotes labels with a clean date, not OCR-garbled ones", async () => {
    const { readableLabel } = await import("./calculators");
    expect(readableLabel("Amount Payable after 24-Apr-26 with 10% LPS")).toBe(true);
    expect(readableLabel("Till 27-AUG-26")).toBe(true);
    expect(readableLabel("Upto 04/05/26")).toBe(true);
    expect(readableLabel("Till 01--CT")).toBe(false);
    const bill = iescoBill({ late_payable_amounts: [{ label: "Till 01--CT", amount: 51800 }, { label: "After 01--CT", amount: 53300 }] });
    const f = computeFacts(bill, "Q4");
    expect(f.draft).not.toMatch(/01--CT/);
    expect(f.draft).toMatch(/first late payment amount/);
  });
});
