/**
 * Code-backed tools for free-form questions in the web app (record 001, step 5).
 * The model may read values from the bill JSON, but every computed number comes
 * from one of these tools, so arithmetic still runs in code.
 */
import type { FunctionTool } from "openai/resources/responses/responses";
import { round2 } from "../level2/format";
import { computeFacts, QUESTION_IDS, STANDARD_QUESTIONS, type QuestionId } from "../level2/calculators";
import type { Bill } from "../schema";

export const OPERATIONS = ["sum", "average", "difference", "percent_change", "percent_of", "multiply", "divide", "min", "max"] as const;
export type Operation = (typeof OPERATIONS)[number];

export type ToolResult = Record<string, unknown>;

/** One arithmetic operation; the result is rounded to 2 decimals, or an error the model can read. */
export function calculate(operation: Operation, values: number[]): ToolResult {
  if (!values.every((v) => typeof v === "number" && Number.isFinite(v))) return { error: "All values must be finite numbers." };
  const pair = () => (values.length === 2 ? values : null);
  switch (operation) {
    case "sum":
      return values.length ? { result: round2(values.reduce((a, b) => a + b, 0)) } : { error: "No values given." };
    case "average":
      return values.length ? { result: round2(values.reduce((a, b) => a + b, 0) / values.length) } : { error: "No values given." };
    case "min":
      return values.length ? { result: Math.min(...values) } : { error: "No values given." };
    case "max":
      return values.length ? { result: Math.max(...values) } : { error: "No values given." };
    case "multiply":
      return values.length ? { result: round2(values.reduce((a, b) => a * b, 1)) } : { error: "No values given." };
    case "difference": {
      const p = pair();
      return p ? { result: round2(p[0] - p[1]) } : { error: "difference needs exactly 2 values: [a, b] gives a − b." };
    }
    case "divide": {
      const p = pair();
      if (!p) return { error: "divide needs exactly 2 values: [a, b] gives a ÷ b." };
      return p[1] === 0 ? { error: "Cannot divide by zero." } : { result: round2(p[0] / p[1]) };
    }
    case "percent_change": {
      const p = pair();
      if (!p) return { error: "percent_change needs exactly 2 values: [from, to]." };
      return p[0] === 0 ? { error: "Percent change from zero is undefined." } : { result: round2(((p[1] - p[0]) / Math.abs(p[0])) * 100) };
    }
    case "percent_of": {
      const p = pair();
      if (!p) return { error: "percent_of needs exactly 2 values: [part, whole]." };
      return p[1] === 0 ? { error: "Cannot take a percentage of zero." } : { result: round2((p[0] / p[1]) * 100) };
    }
    default:
      return { error: `Unknown operation "${operation}". Use one of: ${OPERATIONS.join(", ")}.` };
  }
}

const topics = QUESTION_IDS.map((id) => `${id}: ${STANDARD_QUESTIONS[id]}`).join("\n");

export const TOOLS: FunctionTool[] = [
  {
    type: "function",
    name: "standard_question",
    description:
      "Computed facts and a checked draft answer for one of the 12 standard questions about this bill. " +
      "Use it whenever the question overlaps one of these topics:\n" +
      topics,
    strict: true,
    parameters: {
      type: "object",
      properties: { question_id: { type: "string", enum: [...QUESTION_IDS] } },
      required: ["question_id"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "calculate",
    description:
      "Arithmetic on numbers taken from the bill. Use it for every sum, average, difference, percentage, product or ratio. " +
      "difference: [a, b] → a − b. divide: [a, b] → a ÷ b. percent_change: [from, to] → % change. percent_of: [part, whole] → part as a % of whole. Results are rounded to 2 decimals.",
    strict: true,
    parameters: {
      type: "object",
      properties: {
        operation: { type: "string", enum: [...OPERATIONS] },
        values: { type: "array", items: { type: "number" } },
      },
      required: ["operation", "values"],
      additionalProperties: false,
    },
  },
];

/** Run a tool call from the model. Bad calls return `{ error }` so the model can correct itself. */
export function runTool(bill: Bill, name: string, argsJson: string): ToolResult {
  let args: Record<string, unknown>;
  try {
    args = JSON.parse(argsJson);
  } catch {
    return { error: "Arguments were not valid JSON." };
  }
  if (name === "calculate") return calculate(args.operation as Operation, (args.values as number[]) ?? []);
  if (name === "standard_question") {
    const id = args.question_id as QuestionId;
    if (!QUESTION_IDS.includes(id)) return { error: `Unknown question_id. Use one of: ${QUESTION_IDS.join(", ")}.` };
    const { question_id: _omit, ...facts } = computeFacts(bill, id);
    void _omit;
    return facts as unknown as ToolResult;
  }
  return { error: `Unknown tool "${name}".` };
}
