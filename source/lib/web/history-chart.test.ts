import { describe, expect, it } from "vitest";
import { history, iescoBill, kesc0008, netMeteredBill } from "../level2/fixtures";
import { historyChart, historyMetrics, niceTicks } from "./history-chart";

describe("niceTicks", () => {
  it("rounds the axis out to a 1/2/2.5/5 step that includes zero", () => {
    expect(niceTicks(0, 700)).toEqual([0, 200, 400, 600, 800]);
    expect(niceTicks(0, 151)).toEqual([0, 50, 100, 150, 200]);
    expect(niceTicks(0, 70000)).toEqual([0, 20000, 40000, 60000, 80000]);
  });

  it("spans negative values (net-metered exports)", () => {
    expect(niceTicks(-500, 350)).toEqual([-500, -250, 0, 250, 500]);
  });

  it("gives a usable axis when every value is zero", () => {
    expect(niceTicks(0, 0)).toEqual([0, 1]);
  });
});

describe("historyMetrics", () => {
  it("offers billed amounts when most months print one (IESCO/LESCO)", () => {
    expect(historyMetrics(iescoBill())).toEqual(["units", "billed"]);
  });

  it("offers units only when KE prints amounts for 3 months", () => {
    expect(historyMetrics(kesc0008())).toEqual(["units"]);
  });

  it("offers nothing without dated history", () => {
    expect(historyMetrics(iescoBill({ history: [] }))).toEqual([]);
    expect(historyMetrics(iescoBill({ history: history([["2026-07", null, null]]), units_consumed: null }))).toEqual([]);
  });
});

describe("historyChart", () => {
  it("IESCO: the 12 months before the bill plus the bill month from its printed units", () => {
    const c = historyChart(iescoBill(), "units")!;
    expect(c.bars).toHaveLength(13);
    expect(c.bars[0]).toMatchObject({ month: "2025-08", value: 700, current: false });
    expect(c.bars.at(-1)).toMatchObject({ month: "2026-08", value: 600, current: true });
    // Same window as Q6: the 12 months before the bill month.
    expect(c.average).toEqual({ value: 3880 / 12, months: 12 });
    expect(c.ticks.map((t) => t.value)).toEqual([0, 200, 400, 600, 800]);
    expect(c.bars[0]).toMatchObject({ top: 12.5, height: 87.5 });
    expect(c.zero).toBe(100);
  });

  it("KE: the bill month is already a history column; its printed units are used", () => {
    const c = historyChart(kesc0008(), "units")!;
    expect(c.bars).toHaveLength(13);
    expect(c.bars.filter((b) => b.current)).toHaveLength(1);
    expect(c.bars.at(-1)).toMatchObject({ month: "2026-04", value: 151, current: true });
  });

  it("billed: history amounts only; the bill month has none in the history", () => {
    const c = historyChart(iescoBill(), "billed")!;
    expect(c.bars).toHaveLength(13);
    expect(c.bars.at(-1)).toMatchObject({ month: "2026-08", value: null, current: true, height: 0 });
    expect(c.average!.months).toBe(12);
  });

  it("keeps a gap for a month that is missing, so the time axis stays honest", () => {
    const bill = iescoBill({
      history: history([
        ["2026-05", 250],
        ["2026-07", 500],
      ]),
    });
    const c = historyChart(bill, "units")!;
    expect(c.bars.map((b) => b.month)).toEqual(["2026-05", "2026-06", "2026-07", "2026-08"]);
    expect(c.bars[1]).toMatchObject({ value: null, height: 0 });
  });

  it("net-metered: negative months hang below the zero line", () => {
    const c = historyChart(netMeteredBill(), "units")!;
    expect(c.ticks[0].value).toBeLessThan(0);
    const may = c.bars.find((b) => b.month === "2025-05")!;
    expect(may.value).toBe(-500);
    expect(may.top).toBeCloseTo(c.zero);
    expect(may.top + may.height).toBeGreaterThan(c.zero);
    expect(c.hasNegative).toBe(true);
  });

  it("ignores undated rows and returns null when nothing can be plotted", () => {
    expect(historyChart(iescoBill({ history: [], units_consumed: null }), "units")).toBeNull();
  });
});
