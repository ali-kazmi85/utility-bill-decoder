/**
 * First read of a bill (record 001, step 1): image → strict structured output →
 * normalised `Bill` → Level 1 object. Verification (record 004) builds on this in M4.
 */
import { normaliseExtraction } from "./bill";
import { getModel } from "./config";
import { prepareImage, type PrepareOptions } from "./image";
import { projectLevel1 } from "./level1";
import { callStructuredWithUsage, type StructuredCallOptions } from "./openai";
import { loadPrompt } from "./prompts";
import { RawExtraction, type Bill, type Level1, type Provider } from "./schema";

export type ImageDetail = "high" | "original" | "auto";

export interface ExtractOptions {
  model?: string;
  /** Image detail sent to the model. `original` keeps full resolution. */
  detail?: ImageDetail;
  reasoningEffort?: StructuredCallOptions<typeof RawExtraction>["reasoningEffort"];
  /** Provider known from the file name (`KESC_…` → KE); passed as a hint only. */
  providerHint?: Provider | null;
  image?: PrepareOptions;
  promptName?: string;
}

export interface Extraction {
  raw: RawExtraction;
  bill: Bill;
  level1: Level1;
  meta: {
    model: string;
    prompt: string;
    promptVersion: string;
    detail: ImageDetail;
    reasoningEffort: string | null;
    ms: number;
    usage: { input_tokens: number; output_tokens: number } | null;
    image: { width: number; height: number };
  };
}

/** `KESC_0008.png` → KE; anything else unrecognised → null. */
export function providerFromFileName(name: string): Provider | null {
  const m = /^(KESC|KE|LESCO|IESCO)[_\-\s]/i.exec(name.split(/[\\/]/).pop() ?? "");
  if (!m) return null;
  const p = m[1].toUpperCase();
  return p === "KESC" ? "KE" : (p as Provider);
}

export async function extractBill(image: Buffer, opts: ExtractOptions = {}): Promise<Extraction> {
  const model = opts.model ?? getModel("extract");
  const detail = opts.detail ?? "high";
  const prompt = loadPrompt(opts.promptName ?? "extract");
  const prepared = await prepareImage(image, opts.image);

  const hint = opts.providerHint
    ? `The file name indicates provider ${opts.providerHint}; confirm from the bill itself.`
    : "The provider is not known in advance; identify it from the bill.";

  const started = Date.now();
  const { output: raw, usage } = await callStructuredWithUsage({
    model,
    schema: RawExtraction,
    schemaName: "bill_extraction",
    instructions: prompt.text,
    reasoningEffort: opts.reasoningEffort,
    input: [
      {
        role: "user",
        content: [
          { type: "input_text", text: `Extract this electricity bill. ${hint}` },
          { type: "input_image", image_url: prepared.dataUrl, detail },
        ],
      },
    ],
  });

  const bill = normaliseExtraction(raw);
  return {
    raw,
    bill,
    level1: projectLevel1(bill),
    meta: {
      model,
      prompt: prompt.name,
      promptVersion: prompt.version,
      detail,
      reasoningEffort: opts.reasoningEffort ?? null,
      ms: Date.now() - started,
      usage,
      image: { width: prepared.width, height: prepared.height },
    },
  };
}
