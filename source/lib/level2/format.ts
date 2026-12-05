/** Display helpers for Level 2 facts and draft answers. Numbers are rounded here, once, so the phrasing model never rounds. */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2025-07" → "July 2025". */
export function monthName(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** "2026-04-21" → "21 April 2026". */
export function dateName(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** Add `n` months to "YYYY-MM". */
export function addMonths(iso: string, n: number): string {
  const [y, m] = iso.split("-").map(Number);
  const t = y * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
}

export const monthNumber = (iso: string) => Number(iso.slice(5, 7));

export const round = (n: number, dp = 0) => {
  const f = 10 ** dp;
  const r = Math.round((n + Number.EPSILON * Math.sign(n)) * f) / f;
  return Object.is(r, -0) ? 0 : r;
};
export const round1 = (n: number) => round(n, 1);
export const round2 = (n: number) => round(n, 2);

function grouped(n: number, dp: number): string {
  return Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

/** 3430.24 → "PKR 3,430.24"; 3430 → "PKR 3,430"; negatives as "-PKR 274.99" are avoided: callers word credits. */
export function pkr(n: number): string {
  const dp = Number.isInteger(n) ? 0 : 2;
  return `${n < 0 ? "minus " : ""}PKR ${grouped(n, dp)}`;
}

/** Units with grouping and up to 1 decimal: 1204 → "1,204", 102.7 → "102.7". */
export function num(n: number): string {
  const dp = Number.isInteger(n) ? 0 : 1;
  return `${n < 0 ? "-" : ""}${grouped(n, dp)}`;
}

export const pct = (n: number) => `${grouped(n, Number.isInteger(n) ? 0 : 1)}%`;

/** "a, b and c". */
export function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
