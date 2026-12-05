/**
 * Guards on phrased answers (records 006, 009): every number must come from the
 * facts, the draft or the question; no personal identifiers; English; not empty.
 */
import type { Facts } from "./calculators";

/** Numbers written in a text, commas removed, sign dropped ("-5.4" and "5.4 below" are the same figure). */
export function numbersIn(text: string): number[] {
  return [...text.matchAll(/\d[\d,]*(?:\.\d+)?/g)]
    .map((m) => Number(m[0].replace(/,/g, "").replace(/\.$/, "")))
    .filter((n) => Number.isFinite(n));
}

/** Every number in a value (numbers, numbers written in strings, nested arrays and objects). */
export function collect(value: unknown, out: Set<number> = new Set()): Set<number> {
  if (typeof value === "number") out.add(Math.abs(value));
  else if (typeof value === "string") for (const n of numbersIn(value)) out.add(n);
  else if (Array.isArray(value)) for (const v of value) collect(v, out);
  else if (value && typeof value === "object") for (const v of Object.values(value)) collect(v, out);
  return out;
}

export function allowedNumbers(facts: Facts): Set<number> {
  const out = new Set<number>();
  collect([facts.values, facts.draft, facts.question, facts.interpretation, facts.caveats], out);
  return out;
}

/** Bare small integers used as counts ("3 months", "12 months"); not amounts ("PKR 8") or percentages ("8%"). */
function isCount(text: string, match: RegExpMatchArray): boolean {
  const n = Number(match[0]);
  if (!Number.isInteger(n) || n > 13 || match[0].includes(".")) return false;
  const after = text.slice(match.index! + match[0].length);
  const before = text.slice(0, match.index);
  return !/^\s*%/.test(after) && !/PKR\s*$/i.test(before) && !/Rs\.?\s*$/i.test(before);
}

const IDENTIFIER_PATTERNS: [RegExp, string][] = [
  [/\b\d{5}-\d{7}-\d\b/, "a CNIC number"],
  [/\d{9,}/, "a long digit run (reference, account or meter number)"],
  [/\b(reference|consumer|account|meter|customer)\s*(no\.?|number|id)\b/i, "a mention of an identifier number"],
  [/\b(CNIC|NTN)\b/, "a mention of CNIC/NTN"],
];

/** Problems with a phrased answer, or [] if it can be used. */
export function checkAnswer(answer: string, facts: Facts): string[] {
  return checkText(answer, allowedNumbers(facts));
}

/** As `checkAnswer`, against any set of allowed numbers (free-form questions use the bill and tool results). */
export function checkText(answer: string, allowed: Set<number>): string[] {
  if (!answer.trim()) return ["The answer is empty."];
  const problems: string[] = [];
  const unknown = [
    ...new Set(
      [...answer.matchAll(/\d[\d,]*(?:\.\d+)?/g)]
        .filter((m) => !isCount(answer, m))
        .map((m) => Number(m[0].replace(/,/g, "")))
        .filter((n) => !allowed.has(n)),
    ),
  ];
  if (unknown.length) problems.push(`Numbers not in the facts: ${unknown.join(", ")}. Use only numbers exactly as written in the facts and draft.`);
  for (const [re, what] of IDENTIFIER_PATTERNS) if (re.test(answer.replace(/,/g, ""))) problems.push(`The answer contains ${what}; personal identifiers are not allowed.`);
  if (/[؀-ۿ]/.test(answer)) problems.push("The answer contains Urdu/Arabic script; answer in English only.");
  return problems;
}
