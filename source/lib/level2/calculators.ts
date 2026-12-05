/**
 * Level 2 calculators (records 001, 005, 009): one pure function per standard
 * question, `Bill → Facts`. Every number an answer may use is computed and rounded
 * here; the draft answer is plain English built from those numbers and doubles as
 * the fallback when the phrasing model's answer fails the guards.
 */
import type { Bill } from "../schema";
import { addMonths, dateName, list, monthName, monthNumber, num, pct, pkr, plural, round, round1, round2 } from "./format";

export const STANDARD_QUESTIONS = {
  Q1: "Is this a net-metered (solar) connection or a standard connection? How did you tell?",
  Q2: "Which month in the last 12 months had the highest units consumed?",
  Q3: "How much fuel adjustment am I being charged (shown as FPA or FCA on the bill), and for which month?",
  Q4: "If I don't pay on time, what late payment surcharges will be added?",
  Q5: "Am I consuming more units than in the same month last year?",
  Q6: "What are my average monthly units consumed, and how does this month compare?",
  Q7: "How many more units do I consume in summer (June-August) than in winter (December-February)?",
  Q8: "Looking at the payments for the 12 months shown on the bill, have I been paying every bill?",
  Q9: "Have my units consumed gone up or down over the last 3 months?",
  Q10: "Based on the 12 months trend, how many units should I expect to consume next month?",
  Q11: "If I wanted to spread my electricity cost evenly across the year, how much should I set aside each month?",
  Q12: "If I consume the same units as last month, what would my bill be roughly?",
} as const;

export type QuestionId = keyof typeof STANDARD_QUESTIONS;
export const QUESTION_IDS = Object.keys(STANDARD_QUESTIONS) as QuestionId[];

export interface Facts {
  question_id: QuestionId;
  question: string;
  /** False when the bill lacks what the question needs; the draft says so. */
  available: boolean;
  /** True when the answer is an estimate (must be labelled and explained). */
  estimate: boolean;
  /** The reading of the question used, when it is ambiguous. */
  interpretation: string | null;
  values: Record<string, unknown>;
  caveats: string[];
  /** Deterministic plain-English answer; the fallback if the phrased answer fails the guards. */
  draft: string;
}

type HistoryMonth = Bill["history"][number];
type Dated = HistoryMonth & { month: string };

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const NET_UNITS =
  "This is a net-metered (solar) connection, so these are the net units billed (electricity drawn from the grid minus solar exported), not total household consumption.";
const NET_ESTIMATE =
  "Because this is a net-metered (solar) connection, the billed units depend on how much solar power is exported, so this estimate is less reliable.";

const dated = (bill: Bill): Dated[] => bill.history.filter((h): h is Dated => h.month != null);

/** The 12 history months before the bill month (KE prints the bill month as a 13th column). */
export function previousTwelve(bill: Bill): Dated[] {
  const months = dated(bill);
  const before = bill.bill_month ? months.filter((h) => h.month < bill.bill_month!) : months;
  return before.slice(-12);
}

function withUnits(rows: Dated[]) {
  return rows.filter((h): h is Dated & { units: number } => h.units != null);
}

/** Units for the bill month: the printed units consumed, else the history column for that month. */
export function currentUnits(bill: Bill): number | null {
  if (bill.units_consumed != null) return bill.units_consumed;
  if (!bill.bill_month) return null;
  return dated(bill).find((h) => h.month === bill.bill_month)?.units ?? null;
}

function unitsIn(bill: Bill, month: string): number | null {
  if (month === bill.bill_month) return currentUnits(bill);
  return dated(bill).find((h) => h.month === month)?.units ?? null;
}

function span(rows: Dated[]): string {
  if (!rows.length) return "";
  return rows.length === 1 ? monthName(rows[0].month) : `${monthName(rows[0].month)} to ${monthName(rows[rows.length - 1].month)}`;
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const near = (a: number, b: number, tol = 1) => Math.abs(a - b) <= tol;

/** True when the FPA is billed outside the current bill and added to the amount payable (IESCO, LESCO). */
function fpaSeparate(bill: Bill): boolean {
  const { current_bill: cur, payable_within_due_date: pay, fpa } = bill;
  if (cur == null || pay == null || !fpa.amount) return false;
  const arrears = bill.arrears ?? 0;
  return near(cur + arrears + fpa.amount, pay) && !near(cur + arrears, pay);
}

function facts(
  id: QuestionId,
  draft: string[],
  values: Record<string, unknown>,
  opts: { available?: boolean; estimate?: boolean; interpretation?: string | null; caveats?: string[] } = {},
): Facts {
  const caveats = opts.caveats ?? [];
  return {
    question_id: id,
    question: STANDARD_QUESTIONS[id],
    available: opts.available ?? true,
    estimate: opts.estimate ?? false,
    interpretation: opts.interpretation ?? null,
    values,
    caveats,
    draft: [...draft, ...caveats].filter(Boolean).join(" "),
  };
}

function unavailable(id: QuestionId, reason: string, values: Record<string, unknown> = {}): Facts {
  return facts(id, [reason], values, { available: false });
}

const netCaveat = (bill: Bill, text = NET_UNITS) => (bill.net_metered ? [text] : []);

// ---------------------------------------------------------------------------
// Q1 — net metering
// ---------------------------------------------------------------------------

function evidenceText(e: Bill["net_metering_evidence"][number]): string {
  switch (e.kind) {
    case "net_metering_text":
      return `the text "${e.text}"`;
    case "customer_type_nm":
      return `customer type "NM" (net metering)`;
    case "net_metering_benefit_line":
      return `a "${e.text}" credit line`;
    case "export_register":
      return `an export (solar) meter register ("${e.text}")`;
    case "negative_history_units":
      return "negative units in the consumption history (months when more was exported than imported)";
    default:
      return `"${e.text}"`;
  }
}

function q1(bill: Bill): Facts {
  const registers = bill.registers.map((r) => ({ direction: r.direction, band: r.band, label: r.label }));
  const negativeMonths = dated(bill).filter((h) => h.units != null && h.units < 0).length;
  const values = { net_metered: bill.net_metered, evidence: bill.net_metering_evidence, registers, negative_history_months: negativeMonths, meter_change: bill.meter_change.detected };

  if (bill.net_metered) {
    return facts("Q1", [
      "This is a net-metered (solar) connection.",
      `The bill shows ${list(bill.net_metering_evidence.map(evidenceText))}.`,
    ], values);
  }

  const imports = bill.registers.filter((r) => r.direction === "import");
  const bands = new Set(imports.map((r) => r.band));
  const meter =
    bands.has("off_peak") && bands.has("peak")
      ? "It has separate off-peak and peak readings, which is time-of-use metering of electricity drawn from the grid, not solar export."
      : imports.length
        ? "It has a single meter reading for electricity drawn from the grid."
        : "";
  return facts("Q1", [
    "This is a standard connection, not a net-metered (solar) one.",
    'The bill shows no sign of net metering: no "net metering" text, no export (solar) meter register, no net-metering credit line and no negative units in the consumption history.',
    meter,
  ], values);
}

// ---------------------------------------------------------------------------
// Q2 — highest month in the last 12
// ---------------------------------------------------------------------------

function q2(bill: Bill): Facts {
  const window = withUnits(previousTwelve(bill));
  if (!window.length) return unavailable("Q2", "The bill doesn't show units for previous months, so the highest month can't be identified.");

  const max = Math.max(...window.map((h) => h.units));
  const highest = window.filter((h) => h.units === max).map((h) => ({ month: monthName(h.month), units: h.units }));
  const cur = currentUnits(bill);
  const higher = cur != null && cur > max;
  const interpretation = "the 12 months before this bill's month";

  const draft = [
    `In the 12 months before this bill (${span(window)}), the highest usage was in ${list(highest.map((h) => h.month))}, ${highest.length > 1 ? "each " : ""}at ${num(max)} units.`,
    window.length < 12 ? `The bill shows units for only ${window.length} of those months.` : "",
  ];
  if (cur != null && bill.bill_month) {
    const label = `This bill's month (${monthName(bill.bill_month)}, ${num(cur)} units)`;
    draft.push(higher ? `${label} is higher still, so if you count it, ${monthName(bill.bill_month)} is the highest.` : `${label} is not higher, so the answer is the same if you include it.`);
  }
  return facts("Q2", draft, {
    months_used: window.length,
    period: span(window),
    highest,
    current_month: bill.bill_month ? monthName(bill.bill_month) : null,
    current_units: cur,
    current_month_is_higher: higher,
  }, { interpretation, caveats: netCaveat(bill) });
}

// ---------------------------------------------------------------------------
// Q3 — fuel adjustment
// ---------------------------------------------------------------------------

function q3(bill: Bill): Facts {
  const lines = bill.charges.filter((c) => c.type === "fpa");
  const line = lines.length ? round2(sum(lines.map((c) => c.amount))) : null;
  const amount = bill.fpa.amount ?? line;
  const name = bill.provider === "KE" ? "fuel charge adjustment (FCA)" : "fuel price adjustment (FPA)";
  if (amount == null || amount === 0) return unavailable("Q3", `The bill doesn't show a fuel adjustment (FPA or FCA) charge.`);

  const month = bill.fpa.month ? monthName(bill.fpa.month) : null;
  const separate = fpaSeparate(bill);
  const draft = [
    amount > 0
      ? `You are being charged ${pkr(amount)} as a ${name}${month ? ` for ${month}` : ""}.`
      : `This bill gives you a ${name} credit of ${pkr(Math.abs(amount))}${month ? ` for ${month}` : ""}.`,
  ];
  if (line != null && !near(line, amount)) {
    draft.push(`The fuel adjustment charge line is ${pkr(line)}; with the taxes on it, the total FPA is ${pkr(amount)}.`);
  }
  if (!month) draft.push("The bill doesn't show which month the adjustment relates to.");
  else if (bill.bill_month && bill.fpa.month !== bill.bill_month) {
    draft.push(`The adjustment relates to fuel costs for ${month} and is charged on this ${monthName(bill.bill_month)} bill.`);
  }
  if (separate) draft.push("It is shown separately from the current bill and added to the amount payable.");

  return facts("Q3", draft, {
    amount,
    charge_line: line,
    month,
    bill_month: bill.bill_month ? monthName(bill.bill_month) : null,
    billed_separately: separate,
  });
}

// ---------------------------------------------------------------------------
// Q4 — late payment
// ---------------------------------------------------------------------------

const ORDINALS = ["first", "second", "third", "fourth"];
const MONTH_ABBR = /\b\d{1,2}(?:st|nd|rd|th)?[- /]?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i;

/** A late-payment label is quoted only if its date reads cleanly ("after 24-Apr-26", "Upto 04/05/26"); OCR-garbled labels are not. */
export function readableLabel(label: string): boolean {
  return MONTH_ABBR.test(label) || /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/.test(label);
}

interface Tier {
  label: string | null;
  payable: number | null;
  surcharge: number | null;
  surcharge_printed: boolean;
  surcharge_label: string | null;
}

function q4(bill: Bill): Facts {
  const late = [...bill.late_payable_amounts].sort((a, b) => a.amount - b.amount);
  const sur = [...bill.late_payment_surcharges].sort((a, b) => a.amount - b.amount);
  const within = bill.payable_within_due_date;
  const n = Math.max(late.length, sur.length);
  if (!n) return unavailable("Q4", "The bill doesn't show any late payment surcharge or amount payable after the due date.");

  const tiers: Tier[] = Array.from({ length: n }, (_, i) => {
    const l = late[i];
    const s = sur[i];
    const computed = !s && l && within != null ? round2(l.amount - within) : null;
    return {
      label: l && readableLabel(l.label) ? l.label : null,
      payable: l?.amount ?? null,
      surcharge: s ? s.amount : computed,
      surcharge_printed: !!s,
      surcharge_label: s?.label ?? null,
    };
  });

  const due = bill.due_date ? dateName(bill.due_date) : null;
  const draft = [
    `If you pay after the due date${due ? ` (${due})` : ""}, a late payment surcharge is added${within != null ? ` to the ${pkr(within)} payable within the due date` : ""}.`,
    ...tiers.map((t, i) => {
      const when = t.label ? `For the amount printed as "${t.label}"` : `For the ${ORDINALS[i] ?? "next"} late payment amount`;
      const parts = [
        t.surcharge != null ? `the surcharge is ${pkr(t.surcharge)}` : null,
        t.payable != null ? `you would pay ${pkr(t.payable)}` : null,
      ].filter(Boolean);
      return `${when}, ${parts.join(" and ")}.`;
    }),
  ];
  if (tiers.length > 1) draft.push("The longer you wait, the higher the surcharge.");
  if (tiers.some((t) => !t.surcharge_printed && t.surcharge != null)) {
    draft.push("The surcharge is not printed separately, so it is worked out as the late amount minus the amount payable within the due date.");
  }
  return facts("Q4", draft, { due_date: due, payable_within_due_date: within, tiers });
}

// ---------------------------------------------------------------------------
// Q5 — same month last year
// ---------------------------------------------------------------------------

function q5(bill: Bill): Facts {
  const cur = currentUnits(bill);
  if (!bill.bill_month || cur == null) return unavailable("Q5", "The bill doesn't show this month's units clearly, so it can't be compared with last year.");
  const lyMonth = addMonths(bill.bill_month, -12);
  const ly = unitsIn(bill, lyMonth);
  if (ly == null) {
    return unavailable("Q5", `The bill's history doesn't show units for ${monthName(lyMonth)}, the same month last year, so the comparison can't be made. This month used ${num(cur)} units.`, { current_units: cur });
  }
  const difference = round1(cur - ly);
  const percent = ly > 0 ? round1(((cur - ly) / ly) * 100) : null;
  const verdict = difference > 0 ? "Yes." : difference < 0 ? "No." : "No, it's the same.";
  const change =
    difference === 0
      ? "exactly the same"
      : `${num(Math.abs(difference))} ${difference > 0 ? "more" : "fewer"} units${percent != null ? ` (${pct(Math.abs(percent))} ${difference > 0 ? "higher" : "lower"})` : ""}`;
  return facts("Q5", [
    verdict,
    `This bill (${monthName(bill.bill_month)}) shows ${num(cur)} units, compared with ${num(ly)} units in ${monthName(lyMonth)}: ${change}.`,
  ], {
    current_month: monthName(bill.bill_month),
    current_units: cur,
    last_year_month: monthName(lyMonth),
    last_year_units: ly,
    difference,
    percent_change: percent,
    more: difference > 0,
  }, { caveats: netCaveat(bill) });
}

// ---------------------------------------------------------------------------
// Q6 — average
// ---------------------------------------------------------------------------

function q6(bill: Bill): Facts {
  const window = withUnits(previousTwelve(bill));
  if (!window.length) return unavailable("Q6", "The bill doesn't show units for previous months, so an average can't be worked out.");
  const total = sum(window.map((h) => h.units));
  const avg = total / window.length;
  const cur = currentUnits(bill);
  const values: Record<string, unknown> = {
    months_used: window.length,
    period: span(window),
    total_units: total,
    average: round1(avg),
    current_units: cur,
  };
  const draft = [
    `Your average monthly usage over the ${plural(window.length, "month")} before this bill (${span(window)}) is ${num(round1(avg))} units.`,
    window.length < 12 ? `The bill shows units for only ${window.length} of the 12 months.` : "",
  ];
  if (cur == null) {
    draft.push("The bill doesn't show this month's units clearly, so it can't be compared.");
  } else {
    const diff = round1(cur - avg);
    const p = avg !== 0 ? round1(((cur - avg) / Math.abs(avg)) * 100) : null;
    const withCurrent = round1((total + cur) / (window.length + 1));
    Object.assign(values, { difference: diff, percent_vs_average: p, average_including_current: withCurrent });
    draft.push(
      diff === 0
        ? `This bill's ${num(cur)} units are the same as that average.`
        : `This bill's ${num(cur)} units are ${num(Math.abs(diff))} units${p != null ? ` (${pct(Math.abs(p))})` : ""} ${diff > 0 ? "above" : "below"} that average.`,
      `Including this month, the ${window.length + 1}-month average is ${num(withCurrent)} units.`,
    );
  }
  return facts("Q6", draft, values, { interpretation: "average of the 12 months before this bill's month", caveats: netCaveat(bill) });
}

// ---------------------------------------------------------------------------
// Q7 — summer vs winter
// ---------------------------------------------------------------------------

function q7(bill: Bill): Facts {
  const window = withUnits(previousTwelve(bill));
  const summer = window.filter((h) => [6, 7, 8].includes(monthNumber(h.month)));
  const winter = window.filter((h) => [12, 1, 2].includes(monthNumber(h.month)));
  if (!summer.length || !winter.length) {
    return unavailable("Q7", `The bill's history doesn't show units for ${!summer.length ? "the summer months (June to August)" : "the winter months (December to February)"}, so the seasons can't be compared.`);
  }
  const sT = sum(summer.map((h) => h.units));
  const wT = sum(winter.map((h) => h.units));
  const sA = sT / summer.length;
  const wA = wT / winter.length;
  const diffTotal = round1(sT - wT);
  const diffMonth = round1(sA - wA);
  const fmt = (rows: typeof summer) => list(rows.map((h) => `${monthName(h.month)} (${num(h.units)})`));
  const more = diffMonth >= 0;

  const draft = [
    `In the 12 months before this bill, summer (June to August: ${fmt(summer)}) used ${num(sT)} units in total, an average of ${num(round1(sA))} a month.`,
    `Winter (December to February: ${fmt(winter)}) used ${num(wT)} units, an average of ${num(round1(wA))} a month.`,
    summer.length === winter.length
      ? `So you used ${num(Math.abs(diffTotal))} ${more ? "more" : "fewer"} units in summer than in winter, about ${num(Math.abs(diffMonth))} ${more ? "more" : "fewer"} per month.`
      : `Comparing monthly averages (the bill shows ${summer.length} summer and ${winter.length} winter months), you used about ${num(Math.abs(diffMonth))} ${more ? "more" : "fewer"} units per month in summer.`,
  ];
  const caveats = bill.net_metered ? [NET_UNITS, "Solar export is highest in summer, which can reverse the usual seasonal pattern."] : [];
  return facts("Q7", draft, {
    summer_months: summer.map((h) => ({ month: monthName(h.month), units: h.units })),
    winter_months: winter.map((h) => ({ month: monthName(h.month), units: h.units })),
    summer_total: sT,
    summer_average: round1(sA),
    winter_total: wT,
    winter_average: round1(wA),
    difference_total: diffTotal,
    difference_per_month: diffMonth,
  }, { interpretation: "June–August vs December–February within the 12 months before this bill", caveats });
}

// ---------------------------------------------------------------------------
// Q8 — payments
// ---------------------------------------------------------------------------

type Outcome = "paid_in_full" | "paid_more" | "partly_paid" | "unpaid" | "nothing_due" | "not_shown";

function outcome(h: HistoryMonth): Outcome {
  const { billed_amount: billed, payment } = h;
  if (billed == null) return "not_shown";
  if (billed <= 0) return "nothing_due";
  if (payment == null || payment === 0) return "unpaid";
  if (near(payment, billed)) return "paid_in_full";
  return payment > billed ? "paid_more" : "partly_paid";
}

/**
 * IESCO/LESCO history bill amounts include unpaid amounts carried forward. An unpaid month
 * counts as cleared later when the following bills are at least as large (still unpaid)
 * until one is paid in full.
 */
export function clearedLater(window: Dated[]): { month: string; cleared_in: string }[] {
  const out: { month: string; cleared_in: string }[] = [];
  window.forEach((h, i) => {
    if (outcome(h) !== "unpaid") return;
    let prev = h.billed_amount!;
    for (let j = i + 1; j < window.length; j++) {
      const next = window[j];
      if (next.month !== addMonths(window[j - 1].month, 1) || next.billed_amount == null || next.billed_amount < prev - 1) return;
      const o = outcome(next);
      if (o === "unpaid") {
        prev = next.billed_amount;
        continue;
      }
      if (o === "paid_in_full" || o === "paid_more") out.push({ month: monthName(h.month), cleared_in: monthName(next.month) });
      return;
    }
  });
  return out;
}

function q8(bill: Bill): Facts {
  const window = previousTwelve(bill);
  const rows = window.map((h) => ({ month: monthName(h.month), billed: h.billed_amount, payment: h.payment, status: h.status, outcome: outcome(h) }));
  const shown = rows.filter((r) => r.outcome !== "not_shown");
  if (!shown.length) return unavailable("Q8", "The bill doesn't show bill and payment amounts for previous months, so payment history can't be checked.");

  const of = (o: Outcome) => rows.filter((r) => r.outcome === o);
  const counts = {
    paid_in_full: of("paid_in_full").length,
    paid_more: of("paid_more").length,
    partly_paid: of("partly_paid").length,
    unpaid: of("unpaid").length,
    nothing_due: of("nothing_due").length,
  };
  const notShown = window.length - shown.length;
  const shownRows = window.filter((h) => outcome(h) !== "not_shown");
  const allPaid = counts.unpaid === 0 && counts.partly_paid === 0;

  const cleared = clearedLater(window);
  const clearedSet = new Set(cleared.map((c) => c.month));
  const stillUnpaid = of("unpaid").filter((r) => !clearedSet.has(r.month));
  const verdict = allPaid
    ? "Yes, as far as the bill shows."
    : !stillUnpaid.length && !counts.partly_paid
      ? "Not always on time, but the missed bills appear to have been paid later."
      : "No, not every bill was paid in full.";

  const draft = [
    verdict,
    notShown
      ? `The bill shows bill and payment amounts for only ${plural(shown.length, "month")} (${span(shownRows)}); the other ${notShown} aren't shown.`
      : `The bill shows bill and payment amounts for ${plural(shown.length, "month")} (${span(shownRows)}).`,
  ];
  const paidFull = counts.paid_in_full + counts.paid_more;
  if (paidFull) draft.push(`${paidFull === shown.length - counts.nothing_due && allPaid ? "All" : paidFull} ${paidFull === 1 ? "was" : "were"} paid in full${counts.paid_more ? ` (in ${list(of("paid_more").map((r) => r.month))} you paid more than that month's bill: ${list(of("paid_more").map((r) => `${pkr(r.payment!)} against ${pkr(r.billed!)}`))})` : ""}.`);
  if (counts.unpaid) draft.push(`No payment is shown for ${list(of("unpaid").map((r) => `${r.month} (bill ${pkr(r.billed!)})`))}.`);
  const byClearMonth = new Map<string, string[]>();
  for (const c of cleared) byClearMonth.set(c.cleared_in, [...(byClearMonth.get(c.cleared_in) ?? []), c.month]);
  for (const [paidIn, months] of byClearMonth) {
    const paidRow = rows.find((r) => r.month === paidIn)!;
    draft.push(`The ${paidIn} bill (${pkr(paidRow.billed!)}) was larger and was paid in full, which suggests the unpaid amount for ${list(months)} was carried forward and cleared then.`);
  }
  if (counts.partly_paid) draft.push(`${list(of("partly_paid").map((r) => `${r.month}`))} ${counts.partly_paid === 1 ? "was" : "were"} only partly paid (${list(of("partly_paid").map((r) => `${pkr(r.payment!)} of ${pkr(r.billed!)}`))}).`);
  if (counts.nothing_due) {
    const paidAnyway = of("nothing_due").filter((r) => r.payment != null && r.payment > 0);
    draft.push(`In ${list(of("nothing_due").map((r) => r.month))} the bill was zero or a credit, so nothing was due${paidAnyway.length ? `, though a payment was still made (${list(paidAnyway.map((r) => `${pkr(r.payment!)} in ${r.month}`))})` : ""}.`);
  }
  if (bill.arrears != null && bill.arrears >= 1) {
    draft.push(stillUnpaid.length
      ? `${list(stillUnpaid.map((r) => r.month))} ${stillUnpaid.length === 1 ? "is" : "are"} not shown as paid, and this bill carries arrears of ${pkr(bill.arrears)}.`
      : `This bill also carries arrears of ${pkr(bill.arrears)}.`);
  }

  return facts("Q8", draft, {
    months_in_window: window.length,
    months_with_amounts: shown.length,
    months_not_shown: notShown,
    counts,
    unpaid_months: of("unpaid").map((r) => r.month),
    partly_paid: of("partly_paid").map(({ month, billed, payment }) => ({ month, billed, payment })),
    paid_more: of("paid_more").map(({ month, billed, payment }) => ({ month, billed, payment })),
    cleared_later: cleared,
    still_unpaid: stillUnpaid.map((r) => r.month),
    rows: shown,
    arrears: bill.arrears,
  }, {
    interpretation: "each month's payment is compared with that month's bill as printed in the history; a payment within PKR 1 of the bill counts as paid in full",
  });
}

// ---------------------------------------------------------------------------
// Q9 — last 3 months
// ---------------------------------------------------------------------------

function q9(bill: Bill): Facts {
  if (!bill.bill_month) return unavailable("Q9", "The bill month isn't clear, so the last 3 months can't be identified.");
  const months = [-2, -1, 0].map((d) => addMonths(bill.bill_month!, d));
  const units = months.map((m) => unitsIn(bill, m));
  const missing = months.filter((_, i) => units[i] == null);
  if (missing.length) return unavailable("Q9", `The bill doesn't show units for ${list(missing.map(monthName))}, so the 3-month trend can't be worked out.`);
  const [a, b, c] = units as number[];
  const direction = a < b && b < c ? "up" : a > b && b > c ? "down" : a === b && b === c ? "flat" : "mixed";
  const change = round1(c - a);
  const percent = a > 0 ? round1(((c - a) / a) * 100) : null;
  const path = `${num(a)} units in ${monthName(months[0])}, ${num(b)} in ${monthName(months[1])} and ${num(c)} in ${monthName(months[2])} (this bill)`;
  const overall = change === 0 ? "no overall change" : `${change > 0 ? "an increase" : "a decrease"} of ${num(Math.abs(change))} units${percent != null ? ` (${pct(Math.abs(percent))})` : ""}`;
  const head = {
    up: "Up.",
    down: "Down.",
    flat: "Neither: usage stayed the same.",
    mixed: `It went ${b > a ? "up and then down" : "down and then up"}; overall it is ${change > 0 ? "up" : change < 0 ? "down" : "unchanged"}.`,
  }[direction];
  return facts("Q9", [head, `Usage was ${path}: ${overall} from the first to the last month.`], {
    months: months.map((m, i) => ({ month: monthName(m), units: units[i] })),
    direction,
    change,
    percent_change: percent,
  }, { interpretation: "the last 3 months are this bill's month and the two months before it", caveats: netCaveat(bill) });
}

// ---------------------------------------------------------------------------
// Q10 — forecast
// ---------------------------------------------------------------------------

function q10(bill: Bill): Facts {
  const window = withUnits(previousTwelve(bill));
  if (!window.length) return unavailable("Q10", "The bill doesn't show units for previous months, so next month's usage can't be estimated.");
  const avg = sum(window.map((h) => h.units)) / window.length;
  const estimate = round(avg);
  const next = bill.bill_month ? addMonths(bill.bill_month, 1) : null;
  const lyMonth = bill.bill_month ? addMonths(bill.bill_month, -11) : null;
  const lyUnits = lyMonth ? unitsIn(bill, lyMonth) : null;

  const draft = [
    `Estimate: about ${num(estimate)} units${next ? ` in ${monthName(next)}` : " next month"}.`,
    `This is the average of the ${plural(window.length, "month")} shown before this bill (${span(window)}), ${num(round1(avg))} units, rounded.`,
  ];
  if (lyMonth && lyUnits != null) {
    draft.push(`As a seasonal check, you used ${num(lyUnits)} units in ${monthName(lyMonth)}, the same month last year; usage changes with the season, so next month could be closer to that if last year's pattern repeats.`);
  }
  return facts("Q10", draft, {
    estimate_units: estimate,
    average: round1(avg),
    months_used: window.length,
    period: span(window),
    next_month: next ? monthName(next) : null,
    same_month_last_year: lyMonth && lyUnits != null ? { month: monthName(lyMonth), units: lyUnits } : null,
  }, {
    estimate: true,
    interpretation: "the 12-month trend is taken as the 12-month average, with last year's same month as a seasonal cross-check",
    caveats: netCaveat(bill, NET_ESTIMATE),
  });
}

// ---------------------------------------------------------------------------
// Q11 — monthly set-aside
// ---------------------------------------------------------------------------

/** This month's own charges: the current bill, plus the FPA where it is billed separately (record 009). */
function thisMonthCost(bill: Bill): number | null {
  if (bill.current_bill == null) return null;
  return round2(bill.current_bill + (fpaSeparate(bill) ? bill.fpa.amount! : 0));
}

function q11(bill: Bill): Facts {
  const window = previousTwelve(bill);
  const billed = window.filter((h): h is Dated & { billed_amount: number } => h.billed_amount != null);
  const caveats = netCaveat(bill, NET_ESTIMATE);
  const opts = { estimate: true, caveats, interpretation: "spread evenly = the average monthly cost over a year" };

  if (billed.length >= 10) {
    const carried = clearedLater(window);
    const total = round2(sum(billed.map((h) => h.billed_amount)));
    const monthly = round(total / billed.length);
    return facts("Q11", [
      `Estimate: set aside about ${pkr(monthly)} a month.`,
      `That is the average of the ${billed.length} monthly bill amounts printed in the history (${span(billed)}), which total ${pkr(total)}.`,
      billed.length < 12 ? `The bill doesn't show amounts for the other ${12 - billed.length} months.` : "",
      carried.length
        ? `Some printed amounts appear to include an unpaid earlier bill carried forward (for example ${carried[0].cleared_in}, after no payment in ${carried[0].month}), so this average may overstate your typical monthly cost.`
        : "",
      "Future bills depend on your usage and on monthly adjustments, so the actual amounts will vary.",
    ], { method: "average_billed", months_used: billed.length, period: span(billed), total, monthly_amount: monthly, includes_carried_forward: carried.length > 0 }, opts);
  }

  // KE prints only 3 amounts: cost per unit from the months with both units and amount, × the 12-month average units.
  const pairs: { month: string; units: number; amount: number }[] = billed
    .filter((h) => h.units != null && h.units > 0)
    .map((h) => ({ month: h.month, units: h.units!, amount: h.billed_amount }));
  const cur = currentUnits(bill);
  const curCost = thisMonthCost(bill);
  if (bill.bill_month && cur != null && cur > 0 && curCost != null) pairs.push({ month: bill.bill_month, units: cur, amount: curCost });
  const unitsRows = withUnits(window);
  if (!pairs.length || !unitsRows.length) {
    return unavailable("Q11", "The bill doesn't show enough bill amounts and units to estimate a yearly cost.");
  }
  const rate = sum(pairs.map((p) => p.amount)) / sum(pairs.map((p) => p.units));
  const avgUnits = sum(unitsRows.map((h) => h.units)) / unitsRows.length;
  const monthly = round(rate * avgUnits);
  const monthsText = list(pairs.map((p) => (p.month === bill.bill_month ? `${monthName(p.month)} (this bill)` : monthName(p.month))));
  return facts("Q11", [
    `Estimate: set aside about ${pkr(monthly)} a month.`,
    `The bill prints amounts for only ${plural(pairs.length, "month")} (${monthsText}), which works out to about ${pkr(round2(rate))} per unit.`,
    `Multiplied by your average of ${num(round1(avgUnits))} units a month over the ${unitsRows.length} months before this bill, that gives about ${pkr(monthly)} a month.`,
    "Because the cost per unit changes with usage and monthly adjustments, this is approximate.",
  ], {
    method: "rate_times_units",
    months_used: pairs.length,
    rate_months: pairs.map((p) => ({ month: monthName(p.month), units: p.units, amount: p.amount })),
    cost_per_unit: round2(rate),
    average_units: round1(avgUnits),
    monthly_amount: monthly,
  }, opts);
}

// ---------------------------------------------------------------------------
// Q12 — same units as last month
// ---------------------------------------------------------------------------

function q12(bill: Bill): Facts {
  const cost = thisMonthCost(bill);
  if (cost == null || bill.current_bill == null) return unavailable("Q12", "The bill doesn't show this month's current bill amount, so a comparable bill can't be estimated.");
  const units = currentUnits(bill);
  const separate = fpaSeparate(bill);
  const estimate = round(cost);
  const forUnits = units != null ? ` for ${num(units)} units` : "";
  const draft = [
    `Estimate: roughly ${pkr(estimate)}.`,
    separate
      ? `This bill charged ${pkr(bill.current_bill)}${forUnits}, plus a fuel price adjustment of ${pkr(bill.fpa.amount!)} billed separately, ${pkr(cost)} in total, so the same usage would cost about the same.`
      : `This bill's current charges were ${pkr(bill.current_bill)}${forUnits}, so the same usage would cost about the same.`,
    'I took "last month" to mean the month this bill covers.',
    bill.arrears != null && bill.arrears >= 1 ? `Arrears (${pkr(bill.arrears)}) are not included.` : "",
    "Fuel and quarterly adjustments change from month to month, so the actual bill will differ somewhat.",
    units == null ? "The bill doesn't show this month's units clearly." : "",
  ];
  return facts("Q12", draft, {
    units,
    current_bill: bill.current_bill,
    fpa_separate: separate,
    fpa_amount: separate ? bill.fpa.amount : null,
    arrears: bill.arrears,
    estimate_amount: estimate,
  }, { estimate: true, interpretation: "\"last month\" = the month this bill covers", caveats: netCaveat(bill, NET_ESTIMATE) });
}

const CALCULATORS: Record<QuestionId, (bill: Bill) => Facts> = { Q1: q1, Q2: q2, Q3: q3, Q4: q4, Q5: q5, Q6: q6, Q7: q7, Q8: q8, Q9: q9, Q10: q10, Q11: q11, Q12: q12 };

export function computeFacts(bill: Bill, id: QuestionId): Facts {
  return CALCULATORS[id](bill);
}
