"use client";

/**
 * Consumption-history chart (record 010 §11): hand-written SVG for the bars and lines,
 * HTML for the labels so text stays legible at any width. The geometry and values come
 * from lib/web/history-chart.ts; this file only draws them. Tapping or hovering a month
 * shows its value in the readout below; the history table stays as the full data.
 */
import { useState } from "react";
import { round1 } from "@/lib/level2/format";
import type { Bill } from "@/lib/schema";
import { historyChart, historyMetrics, type Metric } from "@/lib/web/history-chart";
import { month, pkr, units } from "./format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LABELS: Record<Metric, string> = { units: "Units", billed: "Billed (PKR)" };

/** Axis label: 20000 → "20k", 2500 → "2.5k", −250 → "−250". */
function compact(n: number): string {
  const sign = n < 0 ? "−" : "";
  const a = Math.abs(n);
  return sign + (a >= 1000 ? `${round1(a / 1000)}k` : String(a));
}

const valueText = (metric: Metric, v: number) => (metric === "units" ? `${units(v)} units` : pkr(v));

export function HistoryChart({ bill }: { bill: Bill }) {
  const metrics = historyMetrics(bill);
  const [metric, setMetric] = useState<Metric>("units");
  const chart = metrics.includes(metric) ? historyChart(bill, metric) : null;
  const currentIndex = chart ? chart.bars.findIndex((b) => b.current) : -1;
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  if (!chart) return null;

  const n = chart.bars.length;
  const shown = hovered ?? selected ?? (currentIndex >= 0 ? currentIndex : n - 1);
  const bar = chart.bars[shown];
  const avg = chart.average;
  const avgValue = avg ? (metric === "units" ? round1(avg.value) : Math.round(avg.value)) : null;

  return (
    <div className="hc">
      {metrics.length > 1 && (
        <div className="hc-toggle" role="group" aria-label="Show in the chart">
          {metrics.map((m) => (
            <button key={m} type="button" aria-pressed={m === metric} onClick={() => setMetric(m)}>
              {LABELS[m]}
            </button>
          ))}
        </div>
      )}

      <div className="hc-frame">
        <div className="hc-axis" aria-hidden>
          {chart.ticks.map((t) => (
            <span key={t.value} style={{ top: `${t.y}%` }}>
              {compact(t.value)}
            </span>
          ))}
        </div>

        <div className="hc-plot">
          <svg className="hc-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {chart.ticks.map((t) => (
              <line key={t.value} x1="0" x2="100" y1={t.y} y2={t.y} className={t.value === 0 ? "hc-zero" : "hc-grid"} vectorEffect="non-scaling-stroke" />
            ))}
            {chart.bars.map((b, i) => (
              <rect
                key={b.month}
                x={(i + 0.18) * (100 / n)}
                width={0.64 * (100 / n)}
                y={b.top}
                height={b.height}
                className={b.current ? "hc-bar hc-current" : i === shown ? "hc-bar hc-active" : "hc-bar"}
              />
            ))}
            {chart.averageY != null && (
              <line x1="0" x2="100" y1={chart.averageY} y2={chart.averageY} className="hc-avg" vectorEffect="non-scaling-stroke" />
            )}
          </svg>

          <div className="hc-hits" onMouseLeave={() => setHovered(null)}>
            {chart.bars.map((b, i) => (
              <button
                key={b.month}
                type="button"
                aria-pressed={i === selected}
                aria-label={`${month(b.month)}${b.current ? ", this bill" : ""}: ${b.value == null ? "not printed" : valueText(metric, b.value)}`}
                onClick={() => setSelected(i === selected ? null : i)}
                onMouseEnter={() => setHovered(i)}
              />
            ))}
          </div>
        </div>

        <div className="hc-gutter" aria-hidden>
          {chart.averageY != null && avgValue != null && (
            <span style={{ top: `${chart.averageY}%` }}>avg {compact(Math.round(avgValue))}</span>
          )}
        </div>

        <div className="hc-months" aria-hidden>
          {chart.bars.map((b, i) => {
            const m = Number(b.month.slice(5, 7));
            const showYear = i === 0 || m === 1;
            return (
              <span key={b.month} className={b.current ? "hc-month current" : "hc-month"}>
                <span className="hc-m-long">{MONTHS[m - 1]}</span>
                <span className="hc-m-short">{MONTHS[m - 1][0]}</span>
                {showYear && <span className="hc-year">{b.month.slice(0, 4)}</span>}
              </span>
            );
          })}
        </div>
      </div>

      <p className="hc-readout" aria-live="polite">
        <strong>
          {month(bar.month)}
          {bar.current ? " (this bill)" : ""}:
        </strong>{" "}
        {bar.value == null ? (metric === "billed" && bar.current ? "this bill's amount isn't part of the history" : "not printed") : valueText(metric, bar.value)}
        {avg && avgValue != null && (
          <span className="hc-avg-text">
            Average of the {avg.months} months before this bill: {valueText(metric, avgValue)}
          </span>
        )}
      </p>
      <p className="caption">
        Tap a month to see its value.
        {chart.hasNegative ? " Bars below zero are months the bill prints as negative (more solar exported than drawn)." : ""}
        {metric === "billed" ? " Billed amounts as printed in the bill's history; they can include unpaid amounts carried forward." : ""}
      </p>
    </div>
  );
}
