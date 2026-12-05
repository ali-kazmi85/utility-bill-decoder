/**
 * Convert printed bill text to typed values (participant guide §5.2).
 * These functions only reformat: they never round, recalculate or guess.
 * Anything they can't read unambiguously becomes `null`.
 */

type Text = string | null | undefined;

const NUMBER = /^[+-]?\d+(\.\d+)?$/;

function toNumber(s: string): number | null {
  return NUMBER.test(s) ? Number(s) : null;
}

/**
 * Amounts in PKR: `Rs. 19,964` → 19964, `38209CR` → -38209, `(1,234)` → -1234.
 * A `DR` (debit) suffix is dropped.
 */
export function parseAmount(text: Text): number | null {
  if (text == null) return null;
  let s = text.trim();
  if (!s) return null;

  let negate = false;
  const suffix = /\s*(cr|dr)\.?$/i.exec(s);
  if (suffix) {
    negate = suffix[1].toLowerCase() === "cr";
    s = s.slice(0, suffix.index);
  }
  const paren = /^\((.*)\)$/.exec(s);
  if (paren) {
    negate = true;
    s = paren[1];
  }
  s = s.replace(/^(rs\.?|pkr)\s*/i, "").replace(/[,\s]/g, "");

  const n = toNumber(s);
  if (n == null) return null;
  return negate ? -Math.abs(n) : n;
}

/** Plain numbers such as readings, units and load: `8,970` → 8970, `3 KW` → 3. */
export function parseNumber(text: Text): number | null {
  if (text == null) return null;
  const s = text
    .trim()
    .replace(/\s*(kwh|kw|units?)\.?$/i, "")
    .replace(/[,\s]/g, "");
  return s ? toNumber(s) : null;
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];

/** "Sep", "SEPT", "September" → 9; anything else → null. */
function monthFromName(word: string): number | null {
  const w = word.toLowerCase();
  if (w.length < 3) return null;
  const i = MONTH_NAMES.findIndex((name) => name.startsWith(w));
  return i >= 0 && MONTHS[i] === w.slice(0, 3) ? i + 1 : null;
}

function fullYear(y: string): number {
  return y.length === 2 ? 2000 + Number(y) : Number(y);
}

const pad = (n: number) => String(n).padStart(2, "0");

function isoDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return `${year}-${pad(month)}-${pad(day)}`;
}

function isoMonth(year: number, month: number | null): string | null {
  if (month == null || month < 1 || month > 12) return null;
  return `${year}-${pad(month)}`;
}

/**
 * Dates to `YYYY-MM-DD`. Numeric dates are read day first (Pakistani convention).
 * Two-digit years are 20xx.
 */
export function parseDate(text: Text): string | null {
  if (text == null) return null;
  const s = text.trim();
  let m: RegExpExecArray | null;

  if ((m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s))) {
    return isoDate(Number(m[1]), Number(m[2]), Number(m[3]));
  }
  // 22nd Sep 2026 · 07-Apr-2026 · 08 OCT 26
  if ((m = /^(\d{1,2})(?:st|nd|rd|th)?[\s\-./]*([a-z]+)\.?[\s\-./,]*(\d{4}|\d{2})$/i.exec(s))) {
    const month = monthFromName(m[2]);
    return month ? isoDate(fullYear(m[3]), month, Number(m[1])) : null;
  }
  // Sep 22, 2026 · September 22 2026
  if ((m = /^([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/i.exec(s))) {
    const month = monthFromName(m[1]);
    return month ? isoDate(fullYear(m[3]), month, Number(m[2])) : null;
  }
  // 22/09/2026 · 22-09-2026 · 22.09.26
  if ((m = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4}|\d{2})$/.exec(s))) {
    return isoDate(fullYear(m[3]), Number(m[2]), Number(m[1]));
  }
  return null;
}

/** Billing months to `YYYY-MM`: `MAR 2026`, `Apr-26`, `Sep25`, `03/26`. */
export function parseMonth(text: Text): string | null {
  if (text == null) return null;
  const s = text.trim();
  let m: RegExpExecArray | null;

  if ((m = /^(\d{4})-(\d{2})$/.exec(s))) return isoMonth(Number(m[1]), Number(m[2]));
  if ((m = /^([a-z]+)\.?[\s\-/,']*(\d{4}|\d{2})$/i.exec(s))) {
    return isoMonth(fullYear(m[2]), monthFromName(m[1]));
  }
  if ((m = /^(\d{1,2})[/\-.](\d{4}|\d{2})$/.exec(s))) return isoMonth(fullYear(m[2]), Number(m[1]));
  return null;
}
