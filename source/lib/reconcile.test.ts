import { describe, expect, it, vi } from "vitest";
import { normaliseExtraction } from "./bill";
import type { Extraction } from "./extract";
import { rawKesc0008 } from "./fixtures/raw-kesc-0008";
import { projectLevel1 } from "./level1";
import { reconcile, type Rereader } from "./reconcile";
import { Level1, type RawExtraction } from "./schema";

const meta: Extraction["meta"] = {
  model: "m",
  prompt: "extract",
  promptVersion: "1",
  detail: "high",
  reasoningEffort: null,
  ms: 1,
  usage: null,
  image: { width: 1, height: 1 },
};

function read(edit: (r: RawExtraction) => void = () => {}): Extraction {
  const raw = structuredClone(rawKesc0008);
  edit(raw);
  const bill = normaliseExtraction(raw);
  return { raw, bill, level1: projectLevel1(bill), meta };
}

const noReread: Rereader = vi.fn(async () => {
  throw new Error("re-read should not be called");
});
const rereadWith = (answers: Record<string, unknown>): Rereader => vi.fn(async () => answers);
const outcome = (v: Awaited<ReturnType<typeof reconcile>>, field: string) => v.fields.find((f) => f.field === field)!;

describe("reconcile", () => {
  it("identical reads: every field agreed with high confidence, no re-read", async () => {
    const v = await reconcile(read(), read(), noReread);
    expect(v.level1).toEqual(read().level1);
    expect(v.fields.every((f) => f.resolution === "agreed" && f.confidence === "high")).toBe(true);
    expect(v.disputed).toEqual([]);
    expect(noReread).not.toHaveBeenCalled();
  });

  it("prefers the read whose charge lines add up to the total", async () => {
    const second = read((r) => (r.charges[1].amount = "1,045.00"));
    const v = await reconcile(read(), second, noReread);
    expect(v.level1.charges).toEqual(read().level1.charges);
    expect(outcome(v, "charges")).toMatchObject({ resolution: "check", confidence: "high" });
  });

  it("takes the second read when only its current bill passes the checks, and patches the bill", async () => {
    const first = read((r) => (r.current_bill = "3,480.24"));
    const v = await reconcile(first, read(), noReread);
    expect(v.level1.current_bill).toBe(3430.24);
    expect(v.bill.current_bill).toBe(3430.24);
    expect(outcome(v, "current_bill")).toMatchObject({ first: 3480.24, second: 3430.24, resolution: "check" });
    expect(v.checks.final.every((c) => c.status !== "fail")).toBe(true);
  });

  it("re-reads a field no check covers and accepts an answer matching one read", async () => {
    const reread = rereadWith({ tariff: "A1-R" });
    const v = await reconcile(read(), read((r) => (r.tariff = "A1-B")), reread);
    expect(reread).toHaveBeenCalledWith([{ field: "tariff", candidates: ["A1-R", "A1-B"] }]);
    expect(v.level1.tariff).toBe("A1-R");
    expect(outcome(v, "tariff")).toMatchObject({ resolution: "reread", confidence: "medium", reread: "A1-R" });
  });

  it("returns null when the re-read matches neither read", async () => {
    const v = await reconcile(read(), read((r) => (r.tariff = "A1-B")), rereadWith({ tariff: "A2-R" }));
    expect(v.level1.tariff).toBeNull();
    expect(outcome(v, "tariff")).toMatchObject({ resolution: "null", confidence: "low" });
  });

  it("returns null when the re-read is unavailable", async () => {
    const failing: Rereader = async () => {
      throw new Error("timeout");
    };
    const v = await reconcile(read(), read((r) => (r.sanctioned_load_kw = "5")), failing);
    expect(v.level1.sanctioned_load_kw).toBeNull();
    expect(outcome(v, "sanctioned_load_kw").note).toMatch(/timeout/);
  });

  it("a null in one read and a value in the other is a dispute; the re-read decides", async () => {
    const v = await reconcile(read((r) => (r.arrears = null)), read(), rereadWith({ arrears: -0.53 }));
    expect(v.level1.arrears).toBe(-0.53);
  });

  it("keeps the first read's list (low confidence) when a list dispute can't be resolved", async () => {
    // Same amounts, different types: the sums match, so no check decides.
    const second = read((r) => (r.charges[0].type = "meter_rent"));
    const v = await reconcile(read(), second, rereadWith({ charges: [] }));
    expect(v.level1.charges).toEqual(read().level1.charges);
    expect(outcome(v, "charges")).toMatchObject({ resolution: "kept_first", confidence: "low" });
  });

  it("an agreed value that fails a check keeps its value but drops to medium confidence", async () => {
    const both = (r: RawExtraction) => (r.current_reading = "8,907");
    const v = await reconcile(read(both), read(both), noReread);
    expect(v.level1.current_reading).toBe(8907);
    expect(outcome(v, "current_reading")).toMatchObject({ resolution: "agreed", confidence: "medium" });
    expect(outcome(v, "tariff").confidence).toBe("high");
  });

  it("takes the late amounts from the read whose highest late amount wins", async () => {
    const first = read((r) => (r.late_payable_amounts[1].amount = "3,761"));
    const v = await reconcile(first, read(), noReread);
    expect(v.level1.payable_after_due_date).toBe(3716);
    expect(v.bill.late_payable_amounts.map((l) => l.amount)).toEqual([3574, 3716]);
  });

  it("re-reads disputed values outside Level 1 (history, FPA) in the same call", async () => {
    const second = read((r) => {
      r.history[0].units = "114";
      r.history[1].units = "183";
      r.fpa.month = "Mar-26";
      r.tariff = "A1-B";
    });
    const reread = rereadWith({ tariff: "A1-R", "fpa.month": "2026-03", "history.2025-04.units": 114, "history.2025-05.units": 999 });
    const v = await reconcile(read(), second, reread);
    expect(reread).toHaveBeenCalledTimes(1);
    expect(reread).toHaveBeenCalledWith([
      { field: "tariff", candidates: ["A1-R", "A1-B"] },
      { field: "fpa.month", candidates: ["2026-02", "2026-03"] },
      { field: "history.2025-04.units", candidates: [141, 114] },
      { field: "history.2025-05.units", candidates: [138, 183] },
    ]);
    expect(v.otherDisagreements.map((o) => [o.field, o.resolution, o.final])).toEqual([
      ["fpa.month", "reread", "2026-03"],
      ["history.2025-04.units", "reread", 114],
      ["history.2025-05.units", "null", null],
    ]);
    expect(v.bill.fpa.month).toBe("2026-03");
    expect(v.bill.history.find((h) => h.month === "2025-04")!.units).toBe(114);
    expect(v.bill.history.find((h) => h.month === "2025-05")!.units).toBeNull();
  });

  it("keeps the first read's net-metering flag when the re-read can't settle it", async () => {
    const second = read((r) => (r.net_metering_evidence = [{ kind: "other", text: "solar" }]));
    const v = await reconcile(read(), second, rereadWith({}));
    expect(v.bill.net_metered).toBe(false);
    expect(v.otherDisagreements[0]).toMatchObject({ field: "net_metered", resolution: "kept_first" });
  });

  it("adds a history month that only the second read found, when the re-read confirms it", async () => {
    const first = read((r) => (r.history = r.history.filter((h) => !(h.month === "Apr" && h.year === "2025"))));
    const v = await reconcile(first, read(), rereadWith({ "history.2025-04.units": 141 }));
    expect(v.bill.history.find((h) => h.month === "2025-04")).toMatchObject({ units: 141 });
    expect(v.bill.history.map((h) => h.month)).toEqual([...v.bill.history.map((h) => h.month)].sort());
  });

  it("always returns a valid Level 1 object", async () => {
    const second = read((r) => {
      r.tariff = "X";
      r.bill_month = "May-26";
      r.taxes[0].amount = "92.41";
    });
    const v = await reconcile(read(), second, rereadWith({}));
    expect(() => Level1.parse(v.level1)).not.toThrow();
    expect(v.disputed.sort()).toEqual(["bill_month", "tariff", "taxes"]);
  });
});
