import { describe, expect, it } from "vitest";
import { iescoBill, kesc0008 } from "../level2/fixtures";
import { calculate, runTool, TOOLS } from "./tools";

describe("calculate", () => {
  it("does the basic operations, rounded to 2 decimals", () => {
    expect(calculate("sum", [1, 2, 3.333])).toEqual({ result: 6.33 });
    expect(calculate("average", [100, 151, 200])).toEqual({ result: 150.33 });
    expect(calculate("difference", [151, 156.4])).toEqual({ result: -5.4 });
    expect(calculate("percent_change", [200, 150])).toEqual({ result: -25 });
    expect(calculate("percent_of", [520.21, 3430.24])).toEqual({ result: 15.17 });
    expect(calculate("multiply", [151, 22.5])).toEqual({ result: 3397.5 });
    expect(calculate("divide", [3430, 151])).toEqual({ result: 22.72 });
    expect(calculate("min", [5, 2, 9])).toEqual({ result: 2 });
    expect(calculate("max", [5, 2, 9])).toEqual({ result: 9 });
  });

  it("returns an error instead of a wrong number", () => {
    expect(calculate("divide", [10, 0])).toHaveProperty("error");
    expect(calculate("percent_change", [0, 10])).toHaveProperty("error");
    expect(calculate("percent_of", [5, 0])).toHaveProperty("error");
    expect(calculate("difference", [1])).toHaveProperty("error");
    expect(calculate("average", [])).toHaveProperty("error");
    expect(calculate("sum", [1, Number.NaN])).toHaveProperty("error");
    expect(calculate("cube" as never, [1])).toHaveProperty("error");
  });
});

describe("runTool", () => {
  it("returns a standard question's computed facts and draft", () => {
    const out = runTool(kesc0008(), "standard_question", JSON.stringify({ question_id: "Q6" })) as Record<string, unknown>;
    expect(out.draft).toMatch(/156\.4/);
    expect(out).toHaveProperty("values");
    expect(out).not.toHaveProperty("question_id");
  });

  it("runs calculate", () => {
    expect(runTool(iescoBill(), "calculate", JSON.stringify({ operation: "sum", values: [1, 2] }))).toEqual({ result: 3 });
  });

  it("reports bad calls as errors the model can read", () => {
    expect(runTool(iescoBill(), "standard_question", JSON.stringify({ question_id: "Q99" }))).toHaveProperty("error");
    expect(runTool(iescoBill(), "nope", "{}")).toHaveProperty("error");
    expect(runTool(iescoBill(), "calculate", "not json")).toHaveProperty("error");
  });

  it("defines strict function tools for both", () => {
    expect(TOOLS.map((t) => t.name).sort()).toEqual(["calculate", "standard_question"]);
    for (const t of TOOLS) expect(t.strict).toBe(true);
  });
});
