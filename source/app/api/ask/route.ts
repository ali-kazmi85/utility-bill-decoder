/**
 * POST /api/ask — JSON `{ bill, question_id }` or `{ bill, question }` (record 010).
 *
 * - A standard question (by id, or a free-form question with the exact standard wording)
 *   takes the Level 2 path used for level2.csv: facts in code → phrasing → guards → draft fallback.
 * - Any other question goes to the answer model with code-backed tools (lib/chat/ask.ts).
 *
 * The bill comes from the browser (the app keeps no server state), so it is validated first.
 */
import { z } from "zod";
import { askAboutBill, makeModelTurn, matchStandardQuestion } from "@/lib/chat/ask";
import { answerQuestion, makePhraser } from "@/lib/level2/answer";
import { QUESTION_IDS, STANDARD_QUESTIONS } from "@/lib/level2/calculators";
import { Bill } from "@/lib/schema";
import { requestError, resolveKey, runWithKey } from "@/lib/web/byok";
import { type PublicError } from "@/lib/web/errors";

export const maxDuration = 60;

const Body = z.object({
  bill: Bill,
  question_id: z.enum(QUESTION_IDS as [string, ...string[]]).optional(),
  question: z.string().trim().min(1).max(500).optional(),
});

const fail = (e: PublicError) => Response.json({ error: e }, { status: e.status });

export async function POST(request: Request) {
  const resolved = resolveKey(request);
  if ("error" in resolved) return fail(resolved.error);

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await request.json());
  } catch {
    return fail({ kind: "bad_request", status: 400, title: "The question couldn't be sent", message: "Reload the page, upload the bill again and retry." });
  }
  const id = (body.question_id ?? (body.question ? matchStandardQuestion(body.question) : null)) as keyof typeof STANDARD_QUESTIONS | null;
  if (!id && !body.question) {
    return fail({ kind: "bad_request", status: 400, title: "Type a question", message: "Ask something about your bill, or pick one of the suggested questions." });
  }

  try {
    if (id) {
      const a = await runWithKey(resolved, () => answerQuestion(body.bill, id, makePhraser()));
      return Response.json({
        question: STANDARD_QUESTIONS[id],
        answer: a.answer,
        source: a.source === "draft" ? "computed" : "model",
        estimate: a.facts.estimate,
        interpretation: a.facts.interpretation,
      });
    }
    const a = await runWithKey(resolved, () => askAboutBill(body.bill, body.question!, makeModelTurn()));
    return Response.json({
      question: body.question,
      answer: a.answer,
      source: a.source === "fallback" ? "fallback" : "model",
      estimate: false,
      interpretation: null,
      tools: a.toolCalls.map((t) => t.name),
    });
  } catch (err) {
    return fail(requestError(err, resolved.source));
  }
}
