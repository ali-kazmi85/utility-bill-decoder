/**
 * Experiment (M9): can the OpenAI Decisions API check a first read cheaply, so the
 * expensive second read only runs when needed? Each Level 1 value becomes a yes/no
 * statement about the bill image; the model returns the probability it is true.
 * Measured by scripts/decisions-probe.ts with planted errors. Not used by the pipeline.
 */
import type { Level1 } from "./schema";
import { getClient, toModelError } from "./openai";
import { loadPrompt } from "./prompts";

export type ErrorKind = "digit" | "swap";
type Value = number | string;

export interface Statement {
  field: string;
  value: Value;
  text: string;
}

const decimals = (v: number) => (Number.isInteger(v) ? 0 : 2);

/** "3,430.24", "3,430", "663.50": as amounts are printed on bills. */
export function formatAmount(v: number): string {
  return Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: decimals(v), maximumFractionDigits: 2 }).replace(/^/, v < 0 ? "-" : "");
}

function withDigits(v: number, change: (digits: string[]) => void): number {
  const d = decimals(v);
  const digits = Math.abs(v).toFixed(d).replace(".", "").split("");
  change(digits);
  const joined = digits.join("");
  const n = d ? Number(`${joined.slice(0, -d)}.${joined.slice(-d)}`) : Number(joined);
  return v < 0 ? -n : n;
}

const bump = (c: string) => String((Number(c) + 1) % 10);

function plantNumber(v: number, kind: ErrorKind): number {
  return withDigits(v, (digits) => {
    if (kind === "digit") {
      const i = Math.min(1, digits.length - 1);
      digits[i] = bump(digits[i]);
      return;
    }
    for (let i = digits.length - 1; i > 0; i--) {
      if (digits[i] !== digits[i - 1]) {
        [digits[i], digits[i - 1]] = [digits[i - 1], digits[i]];
        return;
      }
    }
    digits[digits.length - 1] = bump(digits[digits.length - 1]);
  });
}

function plantDate(v: string, kind: ErrorKind): string {
  const [y, m, day] = v.split("-").map(Number);
  const pad = (n: number) => String(n).padStart(2, "0");
  if (kind === "swap" || day === undefined) {
    const month = m === 12 ? 11 : m + 1;
    return day === undefined ? `${y}-${pad(month)}` : `${y}-${pad(month)}-${pad(day)}`;
  }
  return `${y}-${pad(m)}-${pad(day < 28 ? day + 1 : day - 1)}`;
}

/** A plausible misread: one digit changed, or two adjacent digits swapped (dates: day or month moved by one). */
export function plantError(v: Value, kind: ErrorKind): Value {
  return typeof v === "number" ? plantNumber(v, kind) : plantDate(v, kind);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function formatDate(v: string): string {
  const [y, m, d] = v.split("-").map(Number);
  return d === undefined ? `${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]} ${y}`;
}

const amount = (v: number) => (v < 0 ? `${formatAmount(-v)} (printed as a credit)` : formatAmount(v));

const FIELDS: [keyof Level1, (v: Value) => string][] = [
  ["sanctioned_load_kw", (v) => `The sanctioned load is ${v} kW.`],
  ["bill_month", (v) => `The bill month is ${formatDate(v as string)}.`],
  ["reading_date", (v) => `The meter reading date is ${formatDate(v as string)}.`],
  ["issue_date", (v) => `The bill issue date is ${formatDate(v as string)}.`],
  ["due_date", (v) => `The due date is ${formatDate(v as string)}.`],
  ["previous_reading", (v) => `The previous meter reading is ${v}.`],
  ["current_reading", (v) => `The present (current) meter reading is ${v}.`],
  ["units_consumed", (v) => `The units billed this month are ${v}.`],
  ["total_charges", (v) => `The total of the electricity charges, before taxes, is ${amount(v as number)}.`],
  ["total_taxes", (v) => `The total of the taxes and government charges is ${amount(v as number)}.`],
  ["current_bill", (v) => `This month's current bill is ${amount(v as number)}.`],
  ["arrears", (v) => `The arrears or previous dues are ${amount(v as number)}.`],
  ["payable_within_due_date", (v) => `The amount payable within the due date is ${amount(v as number)}.`],
  ["payable_after_due_date", (v) => `The highest amount payable after the due date is ${amount(v as number)}.`],
];

/** One statement per printed Level 1 value (nulls and text fields skipped); `plant` states a misread instead. */
export function buildStatements(l1: Partial<Level1>, plant?: ErrorKind): Statement[] {
  const out: Statement[] = [];
  const add = (field: string, v: Value | null | undefined, text: (v: Value) => string) => {
    if (v === null || v === undefined) return;
    const value = plant ? plantError(v, plant) : v;
    out.push({ field, value, text: text(value) });
  };
  for (const [field, text] of FIELDS) add(field, l1[field] as Value | null, text);
  (l1.charges ?? []).forEach((c, i) => add(`charges[${i}]`, c.amount, (v) => `Among the electricity charges, the bill prints a line with the amount ${amount(v as number)}.`));
  (l1.taxes ?? []).forEach((t, i) => add(`taxes[${i}]`, t.amount, (v) => `Among the taxes and government charges, the bill prints a line with the amount ${amount(v as number)}.`));
  return out;
}

export const DECIDE_MODEL = "gpt-6-luna";

export interface CheckResult {
  probabilities: (number | null)[];
  usage: { input_tokens: number; cached_tokens: number } | null;
  ms: number;
}

/** Ask the Decisions API whether each statement is true of the bill image. `null` = refusal. */
export async function checkStatements(
  imageDataUrl: string,
  statements: Statement[],
  opts: { model?: string; detail?: "high" | "original"; root?: string } = {},
): Promise<CheckResult> {
  const prompt = loadPrompt("decide", opts.root);
  const model = opts.model ?? DECIDE_MODEL;
  const started = Date.now();
  try {
    const res = await getClient().decisions.create({
      model,
      input: [
        { role: "developer", content: prompt.text },
        { role: "user", content: [{ type: "input_image", image_url: imageDataUrl, detail: opts.detail ?? "high" }] },
      ],
      questions: statements.map((s, i) => ({ type: "predicate" as const, name: `q${i}`, instructions: s.text })),
    });
    const byName = new Map(res.answers.map((a) => [a.name, a]));
    return {
      probabilities: statements.map((_, i) => {
        const a = byName.get(`q${i}`);
        return a && a.type === "predicate" ? a.probability : null;
      }),
      usage: { input_tokens: res.usage.input_tokens, cached_tokens: res.usage.input_tokens_details.cached_tokens },
      ms: Date.now() - started,
    };
  } catch (err) {
    throw toModelError(err, model);
  }
}
