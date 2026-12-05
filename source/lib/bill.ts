/**
 * Raw model extraction → normalised `Bill` (records 001, 005).
 * Reformatting and the guide's sign/skip rules only; no amount is recalculated.
 */
import { parseAmount, parseDate, parseMonth, parseNumber } from "./normalise";
import type { Bill, RawExtraction } from "./schema";

type HistoryMonth = Bill["history"][number];

function text(s: string | null): string | null {
  const t = s?.trim();
  return t ? t : null;
}

/** Guide §5.3: skip lines printed blank or as 0. Subsidies are recorded as negative (§5.4). */
export function lineItems<T extends { label: string; amount: string | null; type: string }>(items: T[]) {
  return items.flatMap(({ amount, ...rest }) => {
    const n = parseAmount(amount);
    if (n == null || n === 0) return [];
    return [{ ...rest, label: rest.label.trim(), amount: rest.type === "subsidy" ? -Math.abs(n) : n }];
  });
}

function amounts(items: { label: string; amount: string | null }[]) {
  return items.flatMap(({ label, amount }) => {
    const n = parseAmount(amount);
    return n == null ? [] : [{ label: label.trim(), amount: n }];
  });
}

/**
 * Bills print history in up to two tables (KE: a units chart and a billing table).
 * Rows for the same month are merged, keeping the first printed value per column.
 * Sorted oldest first; rows whose month can't be read are kept at the end.
 */
function history(rows: RawExtraction["history"]): HistoryMonth[] {
  const byMonth = new Map<string, HistoryMonth>();
  const undated: HistoryMonth[] = [];

  for (const row of rows) {
    const monthText = row.year ? `${row.month} ${row.year}` : row.month;
    const entry: HistoryMonth = {
      month: parseMonth(monthText),
      month_text: row.month.trim(),
      units: parseNumber(row.units),
      billed_amount: parseAmount(row.billed_amount),
      payment: parseAmount(row.payment),
      status: text(row.status),
    };
    if (!entry.month) {
      undated.push(entry);
      continue;
    }
    const existing = byMonth.get(entry.month);
    if (!existing) {
      byMonth.set(entry.month, entry);
      continue;
    }
    existing.units ??= entry.units;
    existing.billed_amount ??= entry.billed_amount;
    existing.payment ??= entry.payment;
    existing.status ??= entry.status;
  }

  const dated = [...byMonth.values()].sort((a, b) => a.month!.localeCompare(b.month!));
  return [...dated, ...undated];
}

export function normaliseExtraction(raw: RawExtraction): Bill {
  return {
    provider: raw.provider,
    tariff: text(raw.tariff),
    sanctioned_load_kw: parseNumber(raw.sanctioned_load_kw),
    bill_month: parseMonth(raw.bill_month),
    reading_date: parseDate(raw.reading_date),
    issue_date: parseDate(raw.issue_date),
    due_date: parseDate(raw.due_date),
    previous_reading: parseNumber(raw.previous_reading),
    current_reading: parseNumber(raw.current_reading),
    units_consumed: parseNumber(raw.units_consumed),
    charges: lineItems(raw.charges),
    total_charges: parseAmount(raw.total_charges),
    taxes: lineItems(raw.taxes),
    total_taxes: parseAmount(raw.total_taxes),
    current_bill: parseAmount(raw.current_bill),
    arrears: parseAmount(raw.arrears),
    payable_within_due_date: parseAmount(raw.payable_within_due_date),
    late_payable_amounts: amounts(raw.late_payable_amounts),
    late_payment_surcharges: amounts(raw.late_payment_surcharges),
    fpa: {
      amount: parseAmount(raw.fpa.amount),
      month: parseMonth(raw.fpa.month),
      month_text: text(raw.fpa.month),
    },
    history: history(raw.history),
    registers: raw.registers.map((r) => ({
      direction: r.direction,
      band: r.band,
      label: text(r.label),
      previous: parseNumber(r.previous),
      present: parseNumber(r.present),
      units: parseNumber(r.units),
      inferred: r.inferred,
    })),
    net_metering_evidence: raw.net_metering_evidence,
    net_metered: raw.net_metering_evidence.length > 0,
    meter_change: { detected: raw.meter_change.detected, mco_date: parseDate(raw.meter_change.mco_date) },
    carried_forward_units: parseNumber(raw.carried_forward_units),
  };
}
