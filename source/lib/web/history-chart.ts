/**
 * Consumption-history chart for the web app (record 010 §11). Values are as printed:
 * the 12 history months before the bill month plus the bill month itself (its printed
 * units, which IESCO/LESCO leave out of the history). The average uses the same window
 * as Level 2 Q6, so the chart and the answer agree. Missing months stay as gaps.
 * Positions are percentages of the plot height (0 = top), for an SVG drawn with
 * preserveAspectRatio="none" and HTML labels on top.
 */
import { currentUnits, previousTwelve } from "../level2/calculators";
import { addMonths } from "../level2/format";
import type { Bill } from "../schema";

export type Metric = "units" | "billed";

export interface ChartBar {
  month: string;
  value: number | null;
  current: boolean;
  /** Top edge and height as % of the plot height. */
  top: number;
  height: number;
}

export interface HistoryChartModel {
  metric: Metric;
  bars: ChartBar[];
  ticks: { value: number; y: number }[];
  /** Where the zero line sits (% from the top). */
  zero: number;
  average: { value: number; months: number } | null;
  averageY: number | null;
  hasNegative: boolean;
}

const STEPS = [1, 2, 2.5, 5, 10];

/** Evenly spaced axis values from ≤ min(0, lo) to ≥ max(0, hi), about 4 intervals. */
export function niceTicks(lo: number, hi: number): number[] {
  const min = Math.min(0, lo);
  const max = Math.max(0, hi);
  if (max === min) return [0, 1];
  const raw = (max - min) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = STEPS.map((s) => s * mag).find((s) => s >= raw)!;
  const ticks: number[] = [];
  for (let v = Math.floor(min / step) * step; v <= Math.ceil(max / step) * step + step / 1e6; v += step) {
    ticks.push(Math.round(v * 1e6) / 1e6);
  }
  return ticks;
}

interface Point {
  month: string;
  value: number | null;
  current: boolean;
}

function points(bill: Bill, metric: Metric): Point[] {
  const window = previousTwelve(bill);
  const last = bill.bill_month ?? window.at(-1)?.month;
  if (!last) return [];
  const first = window[0]?.month ?? last;
  const byMonth = new Map(window.map((h) => [h.month, h]));
  const row = (m: string) => bill.history.find((h) => h.month === m);

  const out: Point[] = [];
  for (let m = first; m <= last; m = addMonths(m, 1)) {
    const current = m === bill.bill_month;
    const h = current ? row(m) : byMonth.get(m);
    const value = metric === "units" ? (current ? currentUnits(bill) : (h?.units ?? null)) : (h?.billed_amount ?? null);
    out.push({ month: m, value, current });
  }
  return out;
}

/** Which metrics are worth a chart: units when 2+ months print them; billed when most history months print one. */
export function historyMetrics(bill: Bill): Metric[] {
  const metrics: Metric[] = [];
  if (points(bill, "units").filter((p) => p.value != null).length >= 2) metrics.push("units");
  const window = previousTwelve(bill);
  const billed = window.filter((h) => h.billed_amount != null).length;
  if (window.length && billed > window.length / 2) metrics.push("billed");
  return metrics;
}

export function historyChart(bill: Bill, metric: Metric): HistoryChartModel | null {
  const pts = points(bill, metric);
  const values = pts.map((p) => p.value).filter((v): v is number => v != null);
  if (values.length < 2) return null;

  const ticks = niceTicks(Math.min(...values), Math.max(...values));
  const lo = ticks[0];
  const hi = ticks.at(-1)!;
  const y = (v: number) => ((hi - v) / (hi - lo)) * 100;
  const zero = y(0);

  const window = pts.filter((p) => !p.current && p.value != null).map((p) => p.value!);
  const average = window.length ? { value: window.reduce((a, b) => a + b, 0) / window.length, months: window.length } : null;

  return {
    metric,
    bars: pts.map((p) => {
      if (p.value == null) return { ...p, top: zero, height: 0 };
      const top = Math.min(zero, y(p.value));
      return { ...p, top, height: Math.abs(y(p.value) - zero) };
    }),
    ticks: ticks.map((value) => ({ value, y: y(value) })),
    zero,
    average,
    averageY: average ? y(average.value) : null,
    hasNegative: values.some((v) => v < 0),
  };
}
