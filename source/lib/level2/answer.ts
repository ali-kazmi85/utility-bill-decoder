/**
 * Level 2 answer for one bill and question (records 001, 009):
 * facts from code → phrased by the answer model → guards → one retry → draft fallback.
 */
import { z } from "zod";
import { getModel } from "../config";
import { callStructured } from "../openai";
import { loadPrompt } from "../prompts";
import type { Bill } from "../schema";
import { computeFacts, type Facts, type QuestionId } from "./calculators";
import { checkAnswer } from "./guards";

export type Phrase = (facts: Facts, feedback: string[] | null) => Promise<string>;

export interface Answer {
  question_id: QuestionId;
  answer: string;
  source: "model" | "model_retry" | "draft";
  /** Guard problems with each rejected model answer, and any model error. */
  problems: string[];
  facts: Facts;
}

const PhrasedAnswer = z.object({ answer: z.string() });

/** The production phraser: `prompts/answer.md` with the answer model. */
export function makePhraser(opts: { model?: string; root?: string } = {}): Phrase {
  const prompt = loadPrompt("answer", opts.root);
  const model = opts.model ?? getModel("answer");
  return async (facts, feedback) => {
    const shown: Partial<Facts> = { ...facts };
    delete shown.question_id;
    const text = [
      `Question: ${facts.question}`,
      `Facts:\n${JSON.stringify(shown, null, 2)}`,
      feedback ? `Your previous answer had these problems; fix them:\n- ${feedback.join("\n- ")}` : "",
    ].filter(Boolean).join("\n\n");
    const out = await callStructured({
      model,
      schema: PhrasedAnswer,
      schemaName: "answer",
      instructions: prompt.text,
      input: [{ role: "user", content: [{ type: "input_text", text }] }],
      reasoningEffort: "low",
    });
    return out.answer.trim();
  };
}

const message = (err: unknown) => (err instanceof Error ? err.message : String(err));

/** Phrase the facts, check the result, retry once with the problems listed, else use the draft. */
export async function phraseFacts(facts: Facts, phrase: Phrase): Promise<Answer> {
  const problems: string[] = [];
  let feedback: string[] | null = null;
  for (const source of ["model", "model_retry"] as const) {
    try {
      const text = await phrase(facts, feedback);
      const found = checkAnswer(text, facts);
      if (!found.length) return { question_id: facts.question_id, answer: text, source, problems, facts };
      problems.push(...found.map((p) => `${source}: ${p}`));
      feedback = found;
    } catch (err) {
      problems.push(`${source}: ${message(err)}`);
      break; // A model error (missing key, outage) won't fix itself on an immediate retry: use the draft.
    }
  }
  return { question_id: facts.question_id, answer: facts.draft, source: "draft", problems, facts };
}

export async function answerQuestion(bill: Bill, id: QuestionId, phrase: Phrase): Promise<Answer> {
  return phraseFacts(computeFacts(bill, id), phrase);
}
