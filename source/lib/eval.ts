/**
 * Extraction eval scoring (record 006): compare an extraction with a golden file.
 * Pure functions; the CLI in scripts/eval.ts calls the model and saves results.
 */
import { LEVEL1_KEYS, type Bill, type Level1 } from "./schema";

export interface GoldenHistoryMonth {
  month: string; // YYYY-MM
  units?: number | null;
  billed_amount?: number | null;
  payment?: number | null;
}

/** Expected values for one bill. Only the keys present are scored (research samples are partial). */
export interface Golden {
  bill_id: string;
  /** Image path relative to the repository root. */
  image: string;
  notes?: string[];
  level1: Partial<Level1>;
  extra?: {
    net_metered?: boolean;
    fpa_month?: string | null;
    history?: GoldenHistoryMonth[];
  };
}

/** The internal values the eval scores beyond Level 1. */
export interface ActualExtra {
  net_metered: boolean;
  fpa_month: string | null;
  history: Pick<Bill["history"][number], "month" | "units" | "billed_amount" | "payment">[];
}

export function actualExtra(bill: Bill): ActualExtra {
  return {
    net_metered: bill.net_metered,
    fpa_month: bill.fpa.month,
    history: bill.history.map(({ month, units, billed_amount, payment }) => ({ month, units, billed_amount, payment })),
  };
}

type Item = { type: string; amount: number };

const EPS = 1e-6;
const sameNumber = (a: number, b: number) => Math.abs(a - b) < EPS;

/** Items of `a` not matched one-to-one in `b`. */
function unmatched(a: Item[], b: Item[]): Item[] {
  const pool = [...b];
  return a.filter((x) => {
    const i = pool.findIndex((y) => y.type === x.type && sameNumber(y.amount, x.amount));
    if (i < 0) return true;
    pool.splice(i, 1);
    return false;
  });
}

export function compareValue(expected: unknown, actual: unknown): boolean {
  if (expected === null || actual === null || expected === undefined || actual === undefined) {
    return (expected ?? null) === (actual ?? null);
  }
  if (typeof expected === "number" && typeof actual === "number") return sameNumber(expected, actual);
  if (Array.isArray(expected) && Array.isArray(actual)) {
    return (
      expected.length === actual.length &&
      unmatched(expected as Item[], actual as Item[]).length === 0
    );
  }
  return expected === actual;
}

export interface Mismatch {
  field: string;
  expected: unknown;
  actual: unknown;
  missing?: Item[];
  extra?: Item[];
}

export interface BillScore {
  bill_id: string;
  correct: number;
  total: number;
  /** Per-field outcome, so results can be aggregated by field. */
  fields: Record<string, boolean>;
  mismatches: Mismatch[];
}

export function scoreBill(golden: Golden, actual: Level1, extra?: ActualExtra): BillScore {
  const fields: Record<string, boolean> = {};
  const mismatches: Mismatch[] = [];

  const record = (field: string, expected: unknown, got: unknown) => {
    const ok = compareValue(expected, got);
    fields[field] = ok;
    if (ok) return;
    const m: Mismatch = { field, expected, actual: got ?? null };
    if (Array.isArray(expected) && Array.isArray(got)) {
      m.missing = unmatched(expected as Item[], got as Item[]);
      m.extra = unmatched(got as Item[], expected as Item[]);
    }
    mismatches.push(m);
  };

  for (const key of LEVEL1_KEYS) {
    if (key in golden.level1) record(key, golden.level1[key], actual[key]);
  }

  const g = golden.extra;
  if (g && extra) {
    if (g.net_metered !== undefined) record("extra.net_metered", g.net_metered, extra.net_metered);
    if (g.fpa_month !== undefined) record("extra.fpa_month", g.fpa_month, extra.fpa_month);
    for (const row of g.history ?? []) {
      const got = extra.history.find((h) => h.month === row.month);
      for (const col of ["units", "billed_amount", "payment"] as const) {
        if (row[col] === undefined) continue;
        record(`history.${row.month}.${col}`, row[col], got ? got[col] : null);
      }
    }
  }

  const values = Object.values(fields);
  return {
    bill_id: golden.bill_id,
    correct: values.filter(Boolean).length,
    total: values.length,
    fields,
    mismatches,
  };
}

type Tally = { correct: number; total: number };

export interface Summary {
  overall: Tally;
  /** Level 1 accuracy only (the scored part), excluding history and extras. */
  level1: Tally;
  byField: Record<string, Tally>;
  byBill: Record<string, Tally>;
}

/** History fields are grouped as `history.units` etc. so per-field accuracy stays readable. */
const fieldGroup = (field: string) => field.replace(/^history\.\d{4}-\d{2}\./, "history.");

export function summarise(scores: BillScore[]): Summary {
  const add = (t: Record<string, Tally>, k: string, ok: boolean) => {
    t[k] ??= { correct: 0, total: 0 };
    t[k].total++;
    if (ok) t[k].correct++;
  };
  const byField: Record<string, Tally> = {};
  const byBill: Record<string, Tally> = {};
  const overall: Tally = { correct: 0, total: 0 };
  const level1: Tally = { correct: 0, total: 0 };

  for (const s of scores) {
    byBill[s.bill_id] = { correct: s.correct, total: s.total };
    for (const [field, ok] of Object.entries(s.fields)) {
      add(byField, fieldGroup(field), ok);
      overall.total++;
      if (ok) overall.correct++;
      if (!field.includes(".")) {
        level1.total++;
        if (ok) level1.correct++;
      }
    }
  }
  return { overall, level1, byField, byBill };
}

export const pct = (t: Tally) => (t.total ? `${((100 * t.correct) / t.total).toFixed(1)}%` : "n/a");
