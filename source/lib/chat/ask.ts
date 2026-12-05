/**
 * Free-form questions about one bill (record 001 step 5, record 010).
 *
 *   bill JSON + question ──► ANSWER_MODEL with tools ──► tool calls run in code ──► …
 *                                       └──► final text ──► guards ──► one retry ──► fallback
 *
 * Guards are the Level 2 ones (record 009): every number must appear in the bill,
 * the question or a tool result; no personal identifiers; English only. The model
 * call is injected (`ModelTurn`) so the loop is tested with scripted responses.
 */
import type { ResponseInputItem } from "openai/resources/responses/responses";
import { getModel } from "../config";
import { type QuestionId, STANDARD_QUESTIONS, QUESTION_IDS } from "../level2/calculators";
import { checkText, collect } from "../level2/guards";
import { getClient, toModelError } from "../openai";
import { loadPrompt } from "../prompts";
import type { Bill } from "../schema";
import { runTool, TOOLS } from "./tools";

export interface ToolCall {
  call_id: string;
  name: string;
  arguments: string;
}

export interface TurnResult {
  /** Output items to send back on the next turn (messages, reasoning, tool calls). */
  output: unknown[];
  calls: ToolCall[];
  text: string;
}

export type ModelTurn = (items: unknown[]) => Promise<TurnResult>;

export interface FreeAnswer {
  answer: string;
  source: "model" | "model_retry" | "fallback";
  toolCalls: { name: string; arguments: unknown }[];
  problems: string[];
}

export const FALLBACK_ANSWER =
  "I couldn't answer that reliably from this bill. Try one of the standard questions, or ask about a specific value printed on the bill.";

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** The standard question a free-form question matches word for word, if any (it then takes the Level 2 path). */
export function matchStandardQuestion(question: string): QuestionId | null {
  const q = squash(question);
  return QUESTION_IDS.find((id) => squash(STANDARD_QUESTIONS[id]) === q) ?? null;
}

const userMessage = (text: string) => ({ role: "user", content: text });

export async function askAboutBill(
  bill: Bill,
  question: string,
  turn: ModelTurn,
  opts: { maxRounds?: number } = {},
): Promise<FreeAnswer> {
  const maxRounds = opts.maxRounds ?? 6;
  const allowed = collect([bill, question]);
  const toolCalls: FreeAnswer["toolCalls"] = [];
  const drafts: string[] = [];
  const problems: string[] = [];
  const items: unknown[] = [userMessage(`Bill data (JSON):\n${JSON.stringify(bill)}\n\nQuestion: ${question}`)];
  let attempt: "model" | "model_retry" = "model";

  for (let round = 0; round < maxRounds; round++) {
    const r = await turn(items);
    items.push(...r.output);

    if (r.calls.length) {
      for (const c of r.calls) {
        const result = runTool(bill, c.name, c.arguments);
        let parsed: unknown = c.arguments;
        try {
          parsed = JSON.parse(c.arguments);
        } catch {
          /* keep the raw string */
        }
        toolCalls.push({ name: c.name, arguments: parsed });
        collect(result, allowed);
        if (c.name === "standard_question" && typeof result.draft === "string") drafts.push(result.draft);
        items.push({ type: "function_call_output", call_id: c.call_id, output: JSON.stringify(result) });
      }
      continue;
    }

    const text = r.text.trim();
    const found = checkText(text, allowed);
    if (!found.length) return { answer: text, source: attempt, toolCalls, problems };
    problems.push(...found.map((p) => `${attempt}: ${p}`));
    if (attempt === "model_retry") break;
    attempt = "model_retry";
    items.push(userMessage(`Your answer had these problems; fix them and answer again:\n- ${found.join("\n- ")}`));
  }

  const answer = drafts.length === 1 ? drafts[0] : FALLBACK_ANSWER;
  return { answer, source: "fallback", toolCalls, problems };
}

/** The production model turn: `prompts/chat.md` with the answer model and the tools. */
export function makeModelTurn(opts: { model?: string; root?: string } = {}): ModelTurn {
  const prompt = loadPrompt("chat", opts.root);
  const model = opts.model ?? getModel("answer");
  return async (items) => {
    const client = getClient();
    let response;
    try {
      response = await client.responses.create({
        model,
        instructions: prompt.text,
        input: items as ResponseInputItem[],
        tools: TOOLS,
        reasoning: { effort: "low" },
      });
    } catch (err) {
      throw toModelError(err, model);
    }
    const calls = response.output
      .filter((o) => o.type === "function_call")
      .map((o) => ({ call_id: o.call_id, name: o.name, arguments: o.arguments }));
    return { output: response.output, calls, text: response.output_text ?? "" };
  };
}
