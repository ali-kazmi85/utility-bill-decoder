import { describe, expect, it } from "vitest";
import { kesc0008 } from "../level2/fixtures";
import { askAboutBill, FALLBACK_ANSWER, matchStandardQuestion, type ModelTurn, type TurnResult } from "./ask";

const call = (call_id: string, name: string, args: object) => ({ call_id, name, arguments: JSON.stringify(args) });
const reply = (text: string): TurnResult => ({ output: [{ type: "message", text }], calls: [], text });
const calls = (...cs: ReturnType<typeof call>[]): TurnResult => ({
  output: cs.map((c) => ({ type: "function_call", ...c })),
  calls: cs,
  text: "",
});

/** A scripted model: returns the given turns in order and records what it was sent. */
function scripted(turns: TurnResult[]) {
  const seen: unknown[][] = [];
  const turn: ModelTurn = async (items) => {
    seen.push(structuredClone(items));
    const next = turns.shift();
    if (!next) throw new Error("no more scripted turns");
    return next;
  };
  return { turn, seen };
}

describe("askAboutBill", () => {
  it("answers directly when the numbers come from the bill", async () => {
    const { turn } = scripted([reply("Your current bill is PKR 3,430 and you used 151 units.")]);
    const out = await askAboutBill(kesc0008(), "What is my current bill?", turn);
    expect(out.source).toBe("model");
    expect(out.answer).toMatch(/3,430/);
  });

  it("runs tools, feeds results back and allows the tool's numbers", async () => {
    const { turn, seen } = scripted([
      calls(call("c1", "calculate", { operation: "divide", values: [3430, 151] })),
      reply("You paid about PKR 22.72 per unit this month (PKR 3,430 for 151 units)."),
    ]);
    const out = await askAboutBill(kesc0008(), "What did I pay per unit?", turn);
    expect(out.source).toBe("model");
    expect(out.toolCalls).toEqual([{ name: "calculate", arguments: { operation: "divide", values: [3430, 151] } }]);
    const second = seen[1] as { type?: string; call_id?: string; output?: string }[];
    expect(second.find((i) => i.type === "function_call_output")).toMatchObject({ call_id: "c1", output: JSON.stringify({ result: 22.72 }) });
  });

  it("retries once when the answer has a number that isn't in the bill or a tool result", async () => {
    const { turn, seen } = scripted([reply("You paid PKR 99,999 last year."), reply("Your current bill is PKR 3,430.")]);
    const out = await askAboutBill(kesc0008(), "How much?", turn);
    expect(out.source).toBe("model_retry");
    expect(out.problems[0]).toMatch(/99999/);
    expect(JSON.stringify(seen[1])).toMatch(/Numbers not in the facts/);
  });

  it("falls back to the standard draft when both answers fail and a standard question was used", async () => {
    const { turn } = scripted([
      calls(call("c1", "standard_question", { question_id: "Q6" })),
      reply("Average 999,999 units."),
      reply("Still 888,888 units."),
    ]);
    const out = await askAboutBill(kesc0008(), "What's my usual usage?", turn);
    expect(out.source).toBe("fallback");
    expect(out.answer).toMatch(/156\.4/);
  });

  it("falls back to a plain message when nothing reliable is available", async () => {
    const { turn } = scripted([reply("CNIC 12345-1234567-1"), reply("CNIC 12345-1234567-1")]);
    const out = await askAboutBill(kesc0008(), "Who am I?", turn);
    expect(out.source).toBe("fallback");
    expect(out.answer).toBe(FALLBACK_ANSWER);
  });

  it("stops after the round limit", async () => {
    const loop = Array.from({ length: 10 }, (_, i) => calls(call(`c${i}`, "calculate", { operation: "sum", values: [1, 1] })));
    const { turn } = scripted(loop);
    const out = await askAboutBill(kesc0008(), "Loop", turn, { maxRounds: 3 });
    expect(out.source).toBe("fallback");
    expect(out.toolCalls).toHaveLength(3);
  });
});

describe("matchStandardQuestion", () => {
  it("matches the standard wording, ignoring case and spacing", () => {
    expect(matchStandardQuestion("  which month in the last 12 months had the highest units consumed? ")).toBe("Q2");
    expect(matchStandardQuestion("What is my tariff?")).toBeNull();
  });
});
