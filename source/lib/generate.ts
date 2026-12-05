/**
 * Pure helpers for the `generate` command (scripts/generate.ts): matching template
 * rows to bill images, deciding whether a cached extraction can be reused, and
 * building a validated level1.csv.
 */
import path from "node:path";
import { fillLevel1, fillLevel2, validateLevel1Csv, validateLevel2Csv, type CsvRow } from "./csv";
import { STANDARD_QUESTIONS, type QuestionId } from "./level2/calculators";
import type { Level1 } from "./schema";

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".tif", ".tiff"]);

export interface ImageMatch {
  found: Record<string, string>;
  missing: string[];
  ambiguous: { bill_id: string; files: string[] }[];
}

/** Match each `bill_id` to the image file whose base name is exactly that id. */
export function matchBillImages(billIds: string[], files: string[]): ImageMatch {
  const byBase = new Map<string, string[]>();
  for (const f of files) {
    const ext = path.extname(f);
    if (!IMAGE_EXT.has(ext.toLowerCase())) continue;
    const base = path.basename(f, ext);
    byBase.set(base, [...(byBase.get(base) ?? []), f]);
  }
  const out: ImageMatch = { found: {}, missing: [], ambiguous: [] };
  for (const id of billIds) {
    const matches = byBase.get(id) ?? [];
    if (matches.length === 1) out.found[id] = matches[0];
    else if (matches.length === 0) out.missing.push(id);
    else out.ambiguous.push({ bill_id: id, files: [...matches].sort() });
  }
  return out;
}

/** What a cached extraction depends on; a change to any of it means the bill is read again. */
export interface CacheKey {
  imageSha256: string;
  prompts: Record<string, string>;
  models: Record<string, string>;
}

export function cacheIsFresh(saved: CacheKey | undefined, current: CacheKey): boolean {
  return saved != null && JSON.stringify(saved) === JSON.stringify(current);
}

/** level1.csv from the template and one Level 1 object per bill; throws if the result isn't valid. */
export function buildLevel1Csv(template: string, level1ByBill: Record<string, Level1>): string {
  const json = Object.fromEntries(Object.entries(level1ByBill).map(([id, l1]) => [id, JSON.stringify(l1)]));
  const csv = fillLevel1(template, json);
  const problems = validateLevel1Csv(csv, template);
  if (problems.length) throw new Error(`level1.csv is not valid:\n  ${problems.join("\n  ")}`);
  return csv;
}

const squash = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

/** The calculator for a level2.csv row; throws if the id is unknown or its question text differs from the standard one. */
export function questionIdFor(row: { question_id?: string; question?: string }): QuestionId {
  const id = (row.question_id ?? "") as QuestionId;
  const expected = STANDARD_QUESTIONS[id];
  if (!expected) throw new Error(`Unknown question_id "${row.question_id}": no calculator for it.`);
  if (squash(expected) !== squash(row.question ?? "")) {
    throw new Error(`Question ${id} in the template doesn't match the standard question:\n  template: ${row.question}\n  expected: ${expected}`);
  }
  return id;
}

/** level2.csv from the template and an answer per row; throws if the result isn't valid. */
export function buildLevel2Csv(template: string, answerFor: (row: CsvRow) => string | undefined): string {
  const csv = fillLevel2(template, answerFor);
  const problems = validateLevel2Csv(csv, template);
  if (problems.length) throw new Error(`level2.csv is not valid:\n  ${problems.join("\n  ")}`);
  return csv;
}
