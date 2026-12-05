/**
 * Reconcile two reads of the same bill (record 004, steps 3–5).
 *
 * Field by field over the Level 1 object:
 *   agreed            → keep (confidence drops to medium if a check involving it fails)
 *   disputed, then in order:
 *     1. the value that passes the arithmetic checks the other fails  → "check"
 *     2. a targeted re-read that matches one of the two values        → "reread"
 *     3. otherwise `null`                                             → "null"
 *        (lists can't be null: the first read is kept, low confidence → "kept_first")
 *
 * Values outside Level 1 that Level 2 relies on (history cells, FPA amount and month,
 * the net-metering flag) are compared too. No check covers them, so a disagreement
 * goes straight to the same re-read call: a matching answer wins, otherwise `null`
 * (the net-metering flag can't be null: the first read is kept, flagged).
 *
 * Pure apart from the injected re-reader, so it is unit-tested without the API.
 */
import { factsFrom, runChecks, type CheckFacts, type CheckResult, type Level1Field } from "./checks";
import { compareValue } from "./eval";
import type { Extraction } from "./extract";
import { LEVEL1_KEYS, Level1, type Bill } from "./schema";

export type Resolution = "agreed" | "check" | "reread" | "null" | "kept_first";
export type Confidence = "high" | "medium" | "low";

export interface FieldOutcome {
  field: Level1Field;
  first: unknown;
  second: unknown;
  final: unknown;
  resolution: Resolution;
  confidence: Confidence;
  /** The re-read's (normalised) answer, when one was made. */
  reread?: unknown;
  note?: string;
}

/** `field` is a Level 1 key, `fpa.amount`, `fpa.month`, `net_metered` or `history.YYYY-MM.<units|billed_amount|payment>`. */
export interface RereadRequest {
  field: string;
  candidates: [unknown, unknown];
}

/**
 * Returns a normalised value per requested field: `null` means the model found it
 * not printed or unreadable; a missing key means no answer.
 */
export type Rereader = (requests: RereadRequest[]) => Promise<Record<string, unknown>>;

export interface OtherDisagreement {
  field: string;
  first: unknown;
  second: unknown;
  final: unknown;
  resolution: Exclude<Resolution, "agreed" | "check">;
  reread?: unknown;
  note?: string;
}

export interface Reconciled {
  level1: Level1;
  /** The first read's full bill with resolved Level 1 values applied (for Level 2 and the UI). */
  bill: Bill;
  fields: FieldOutcome[];
  disputed: Level1Field[];
  checks: { first: CheckResult[]; second: CheckResult[]; final: CheckResult[] };
  /** Differences outside Level 1 (history, FPA, net metering) and how they were resolved. */
  otherDisagreements: OtherDisagreement[];
}

const LIST_FIELDS = new Set<Level1Field>(["charges", "taxes"]);

function checksFor(facts: CheckFacts, field: Level1Field) {
  const rs = runChecks(facts).filter((r) => r.fields.includes(field));
  return {
    pass: rs.filter((r) => r.status === "pass").length,
    fail: rs.filter((r) => r.status === "fail").length,
  };
}

/** 0 or 1 if exactly one candidate passes its checks and the other fails one; otherwise null. */
function decideByChecks(base: CheckFacts, field: Level1Field, candidates: [unknown, unknown]): 0 | 1 | null {
  const [a, b] = candidates.map((c) => checksFor({ ...base, [field]: c } as CheckFacts, field));
  const clean = (x: typeof a) => x.fail === 0 && x.pass > 0;
  if (clean(a) && b.fail > 0) return 0;
  if (clean(b) && a.fail > 0) return 1;
  return null;
}

const HISTORY_FIELD = /^history\.(\d{4}-\d{2})\.(units|billed_amount|payment)$/;

function otherDisputes(a: Bill, b: Bill): RereadRequest[] {
  const out: RereadRequest[] = [];
  const add = (field: string, x: unknown, y: unknown) => {
    if ((x ?? null) !== (y ?? null)) out.push({ field, candidates: [x ?? null, y ?? null] });
  };
  add("net_metered", a.net_metered, b.net_metered);
  add("fpa.amount", a.fpa.amount, b.fpa.amount);
  add("fpa.month", a.fpa.month, b.fpa.month);
  const months = [...new Set([...a.history, ...b.history].map((h) => h.month).filter(Boolean))].sort() as string[];
  for (const m of months) {
    const x = a.history.find((h) => h.month === m);
    const y = b.history.find((h) => h.month === m);
    for (const col of ["units", "billed_amount", "payment"] as const) add(`history.${m}.${col}`, x?.[col], y?.[col]);
  }
  return out;
}

/** Apply resolved values outside Level 1 to the bill. */
function patchOther(bill: Bill, second: Bill, outcomes: OtherDisagreement[]): void {
  for (const o of outcomes) {
    if (o.final === o.first) continue;
    if (o.field === "net_metered") bill.net_metered = o.final as boolean;
    else if (o.field === "fpa.amount") bill.fpa.amount = o.final as number | null;
    else if (o.field === "fpa.month") {
      bill.fpa.month = o.final as string | null;
      bill.fpa.month_text = o.final === null ? null : o.final === o.second ? second.fpa.month_text : bill.fpa.month_text;
    } else {
      const [, month, col] = HISTORY_FIELD.exec(o.field)!;
      let row = bill.history.find((h) => h.month === month);
      if (!row) {
        if (o.final === null) continue;
        const text = second.history.find((h) => h.month === month)?.month_text ?? month;
        row = { month, month_text: text, units: null, billed_amount: null, payment: null, status: null };
        bill.history.push(row);
      }
      row[col as "units" | "billed_amount" | "payment"] = o.final as number | null;
    }
  }
  // Keep oldest-first order, undated rows last (as in normaliseExtraction).
  bill.history.sort((x, y) => (x.month && y.month ? x.month.localeCompare(y.month) : x.month ? -1 : y.month ? 1 : 0));
}

/** Apply resolved Level 1 values to the first read's bill so Level 2 sees the same numbers. */
function patchBill(first: Extraction, second: Extraction, outcomes: FieldOutcome[]): Bill {
  const bill = structuredClone(first.bill);
  for (const o of outcomes) {
    if (compareValue(o.first, o.final)) continue;
    const fromSecond = o.final !== null && compareValue(o.second, o.final);
    switch (o.field) {
      case "charges":
        bill.charges = fromSecond ? structuredClone(second.bill.charges) : bill.charges;
        break;
      case "taxes":
        bill.taxes = fromSecond ? structuredClone(second.bill.taxes) : bill.taxes;
        break;
      case "payable_after_due_date":
        bill.late_payable_amounts =
          o.final === null ? [] : fromSecond ? structuredClone(second.bill.late_payable_amounts) : [{ label: "Payable after due date (re-read)", amount: o.final as number }];
        break;
      default:
        (bill as Record<string, unknown>)[o.field] = o.final;
    }
  }
  return bill;
}

export async function reconcile(first: Extraction, second: Extraction, reread: Rereader): Promise<Reconciled> {
  const a = first.level1;
  const b = second.level1;
  const disputed = LEVEL1_KEYS.filter((k) => !compareValue(a[k], b[k]));
  const base = factsFrom(first.bill, a);

  const outcomes = new Map<Level1Field, FieldOutcome>();
  const toReread: RereadRequest[] = [];

  for (const field of disputed) {
    const candidates: [unknown, unknown] = [a[field], b[field]];
    const pick = decideByChecks(base, field, candidates);
    const o: FieldOutcome = { field, first: candidates[0], second: candidates[1], final: null, resolution: "null", confidence: "low" };
    if (pick !== null) Object.assign(o, { final: candidates[pick], resolution: "check", confidence: "high" });
    else toReread.push({ field, candidates });
    outcomes.set(field, o);
  }

  const others = otherDisputes(first.bill, second.bill);
  const requests = [...toReread, ...others];
  let answers: Record<string, unknown> = {};
  let error: string | undefined;
  if (requests.length) {
    try {
      answers = await reread(requests);
    } catch (err) {
      error = `re-read failed: ${err instanceof Error ? err.message : String(err)}`;
    }
  }

  /** Index of the candidate the re-read confirms (-1 if none), plus a note. */
  const judge = ({ field, candidates }: RereadRequest) => {
    const answered = Object.hasOwn(answers, field);
    const match = answered ? candidates.findIndex((c) => compareValue(c, answers[field])) : -1;
    const note = error ?? (!answered ? "no re-read answer" : match < 0 ? "re-read matched neither read" : undefined);
    return { answered, match, note };
  };

  for (const req of toReread) {
    const o = outcomes.get(req.field as Level1Field)!;
    const { answered, match, note } = judge(req);
    if (answered) o.reread = answers[req.field];
    if (match >= 0) Object.assign(o, { final: req.candidates[match], resolution: "reread", confidence: "medium" });
    else if (LIST_FIELDS.has(o.field)) Object.assign(o, { final: req.candidates[0], resolution: "kept_first", confidence: "low" });
    if (note) o.note = note;
  }

  const otherOutcomes: OtherDisagreement[] = others.map((req) => {
    const { answered, match, note } = judge(req);
    const [first, second] = req.candidates;
    const o: OtherDisagreement =
      match >= 0
        ? { field: req.field, first, second, final: req.candidates[match], resolution: "reread" }
        : req.field === "net_metered"
          ? { field: req.field, first, second, final: first, resolution: "kept_first" }
          : { field: req.field, first, second, final: null, resolution: "null" };
    if (answered) o.reread = answers[req.field];
    if (note) o.note = note;
    return o;
  });

  const finalObj = Object.fromEntries(
    LEVEL1_KEYS.map((k) => [k, outcomes.has(k) ? outcomes.get(k)!.final : a[k]]),
  ) as Level1;
  const level1 = Level1.parse(finalObj);

  const fields: FieldOutcome[] = LEVEL1_KEYS.map(
    (k) => outcomes.get(k) ?? { field: k, first: a[k], second: b[k], final: a[k], resolution: "agreed", confidence: "high" },
  );
  const bill = patchBill(first, second, fields);
  patchOther(bill, second.bill, otherOutcomes);
  const finalChecks = runChecks(factsFrom(bill, level1));

  // Agreed values that still fail a check: kept, but flagged.
  const failing = new Set(finalChecks.filter((c) => c.status === "fail").flatMap((c) => c.fields));
  for (const f of fields) {
    if (f.resolution === "agreed" && failing.has(f.field)) {
      f.confidence = "medium";
      f.note = "both reads agree, but a check involving this field fails";
    }
  }

  return {
    level1,
    bill,
    fields,
    disputed,
    checks: { first: runChecks(base), second: runChecks(factsFrom(second.bill, b)), final: finalChecks },
    otherDisagreements: otherOutcomes,
  };
}
