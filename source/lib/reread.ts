/**
 * Targeted re-read of disputed fields (record 004, step 4.2).
 *
 * The bills carry no coordinates, so instead of cropping one field the model gets
 * the enhanced page plus enlarged overlapping quadrant crops, and a narrow question
 * per disputed field. Answers come back as printed text and are normalised here
 * exactly like a first read.
 */
import { z } from "zod";
import { lineItems } from "./bill";
import { getModel } from "./config";
import { prepareImage, zoomTiles } from "./image";
import { parseAmount, parseDate, parseMonth, parseNumber } from "./normalise";
import { callStructuredWithUsage } from "./openai";
import { loadPrompt } from "./prompts";
import type { Rereader, RereadRequest } from "./reconcile";
import { CHARGE_TYPES, PROVIDERS, TAX_TYPES } from "./schema";

export const RereadAnswer = z.object({
  answers: z.array(
    z.object({
      field: z.string().describe("The field name exactly as asked"),
      printed: z.string().nullable(),
      items: z
        .array(z.object({ label: z.string(), type: z.string(), amount: z.string().nullable() }))
        .nullable(),
      where: z.string(),
    }),
  ),
});
export type RereadAnswer = z.infer<typeof RereadAnswer>;

type Answer = RereadAnswer["answers"][number];

/** Printed text → the normalised value for that field (as a first read would give it). */
export function normaliseAnswer(a: Answer): unknown {
  const p = a.printed;
  const history = /^history\.\d{4}-\d{2}\.(units|billed_amount|payment)$/.exec(a.field);
  if (history) return history[1] === "units" ? parseNumber(p) : parseAmount(p);
  switch (a.field) {
    case "net_metered":
      return p != null && p.trim() !== "";
    case "fpa.month":
      return parseMonth(p);
    case "fpa.amount":
      return parseAmount(p);
    case "provider": {
      const v = p?.trim().toUpperCase().replace(/^KESC$/, "KE");
      return PROVIDERS.includes(v as never) ? v : null;
    }
    case "tariff":
      return p?.trim() || null;
    case "bill_month":
      return parseMonth(p);
    case "reading_date":
    case "issue_date":
    case "due_date":
      return parseDate(p);
    case "sanctioned_load_kw":
    case "previous_reading":
    case "current_reading":
    case "units_consumed":
      return parseNumber(p);
    case "charges":
    case "taxes": {
      const allowed: readonly string[] = a.field === "charges" ? CHARGE_TYPES : TAX_TYPES;
      const fallback = a.field === "charges" ? "other" : "other_tax";
      const items = (a.items ?? []).map((i) => ({ ...i, type: allowed.includes(i.type) ? i.type : fallback }));
      return lineItems(items).map(({ type, amount }) => ({ type, amount }));
    }
    default:
      return parseAmount(p);
  }
}

const show = (v: unknown) => (v === null ? "null (not printed / unreadable)" : JSON.stringify(v));

export function rereadQuestion(requests: RereadRequest[]): string {
  const lines = requests.map(
    ({ field, candidates: [a, b] }) => `- \`${field}\`: read 1 = ${show(a)}; read 2 = ${show(b)}`,
  );
  return [
    "The two reads disagree on these fields (values shown after normalisation: numbers without commas, credits negative, dates as YYYY-MM-DD, months as YYYY-MM):",
    ...lines,
    "",
    "Report what is printed for each field.",
  ].join("\n");
}

export interface RereadOptions {
  model?: string;
}

export interface RereadCall {
  model: string;
  promptVersion: string;
  ms: number;
  usage: { input_tokens: number; output_tokens: number } | null;
  fields: string[];
  answers: RereadAnswer["answers"];
}

/** A `Rereader` bound to one (enhanced) bill image. Each call is appended to `log`. */
export function makeRereader(image: Buffer, opts: RereadOptions = {}, log: RereadCall[] = []): Rereader {
  return async (requests: RereadRequest[]) => {
    const model = opts.model ?? getModel("extract");
    const prompt = loadPrompt("reread");
    const extractRules = loadPrompt("extract");
    const [page, tiles] = await Promise.all([prepareImage(image), zoomTiles(image)]);
    const tileImages = await Promise.all(tiles.map((t) => prepareImage(t.buffer)));

    const started = Date.now();
    const { output, usage } = await callStructuredWithUsage({
      model,
      schema: RereadAnswer,
      schemaName: "bill_reread",
      instructions: `${prompt.text}\n\n# Reference: extraction rules (prompt extract v${extractRules.version})\n\n${extractRules.text}`,
      input: [
        {
          role: "user",
          content: [
            { type: "input_text", text: rereadQuestion(requests) },
            { type: "input_text", text: "Whole bill:" },
            { type: "input_image", image_url: page.dataUrl, detail: "high" },
            ...tiles.flatMap((t, i) => [
              { type: "input_text" as const, text: `Enlarged crop: ${t.name}` },
              { type: "input_image" as const, image_url: tileImages[i].dataUrl, detail: "high" as const },
            ]),
          ],
        },
      ],
    });
    log.push({
      model,
      promptVersion: prompt.version,
      ms: Date.now() - started,
      usage,
      fields: requests.map((r) => r.field),
      answers: output.answers,
    });

    const wanted = new Set(requests.map((r) => r.field));
    const result: Record<string, unknown> = {};
    for (const a of output.answers) {
      if (wanted.has(a.field) && !Object.hasOwn(result, a.field)) result[a.field] = normaliseAnswer(a);
    }
    return result;
  };
}
