/**
 * CSV I/O for the scored outputs (guide §8.2). Outputs are always built from the
 * supplied templates: header, row order, bill_id, question_id and question are
 * copied unchanged; only the `json` / `answer` cell is filled.
 */
import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { Level1 } from "./schema";

export type CsvRow = Record<string, string>;

export function parseCsv(text: string): { columns: string[]; rows: CsvRow[] } {
  const records: string[][] = parse(text.replace(/^﻿/, ""), { relax_column_count: false });
  const [columns = [], ...data] = records;
  const rows = data.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i] ?? ""])));
  return { columns, rows };
}

function toCsv(columns: string[], rows: CsvRow[]): string {
  return stringify(rows, { header: true, columns, record_delimiter: "unix" });
}

function fill(template: string, column: string, valueFor: (row: CsvRow) => string | undefined, key: (row: CsvRow) => string) {
  const { columns, rows } = parseCsv(template);
  if (!columns.includes(column)) throw new Error(`Template has no "${column}" column.`);
  const filled = rows.map((row) => {
    const value = valueFor(row);
    if (value == null || !value.trim()) throw new Error(`No ${column} for ${key(row)}: cells must not be empty.`);
    return { ...row, [column]: value };
  });
  return toCsv(columns, filled);
}

/** Fill level1.csv from one-line JSON strings keyed by bill_id. */
export function fillLevel1(template: string, jsonByBill: Record<string, string>): string {
  for (const [id, json] of Object.entries(jsonByBill)) {
    if (/[\r\n]/.test(json)) throw new Error(`JSON for ${id} must be on a single line.`);
  }
  return fill(template, "json", (row) => jsonByBill[row.bill_id], (row) => row.bill_id);
}

/** Fill level2.csv using a function that returns the answer for each template row. */
export function fillLevel2(template: string, answerFor: (row: CsvRow) => string | undefined): string {
  return fill(template, "answer", answerFor, (row) => `${row.bill_id}/${row.question_id}`);
}

function compareToTemplate(output: string, template: string, fixed: string[], filled: string) {
  const problems: string[] = [];
  const out = parseCsv(output);
  const tpl = parseCsv(template);

  if (out.columns.join() !== tpl.columns.join()) {
    problems.push(`columns are [${out.columns}], expected [${tpl.columns}]`);
  }
  if (out.rows.length !== tpl.rows.length) {
    problems.push(`${out.rows.length} rows, expected ${tpl.rows.length} rows`);
  }
  out.rows.forEach((row, i) => {
    const expected = tpl.rows[i];
    if (expected) {
      for (const col of fixed) {
        if (row[col] !== expected[col]) {
          problems.push(`row ${i + 1}: ${col} is "${row[col]}", expected "${expected[col]}"`);
        }
      }
    }
    if (!row[filled]?.trim()) problems.push(`row ${i + 1} (${row.bill_id}): ${filled} is empty`);
  });
  return { problems, rows: out.rows };
}

/** Problems with a level1.csv, or [] if it's valid. */
export function validateLevel1Csv(output: string, template: string): string[] {
  const { problems, rows } = compareToTemplate(output, template, ["bill_id"], "json");
  for (const row of rows) {
    if (!row.json?.trim()) continue;
    if (/[\r\n]/.test(row.json)) problems.push(`${row.bill_id}: JSON spans several lines`);
    let value: unknown;
    try {
      value = JSON.parse(row.json);
    } catch {
      problems.push(`${row.bill_id}: invalid JSON`);
      continue;
    }
    const result = Level1.safeParse(value);
    if (!result.success) {
      for (const issue of result.error.issues) {
        problems.push(`${row.bill_id}: ${issue.path.join(".") || "(root)"}: ${issue.message}`);
      }
    }
  }
  return problems;
}

/** Problems with a level2.csv, or [] if it's valid. */
export function validateLevel2Csv(output: string, template: string): string[] {
  return compareToTemplate(output, template, ["bill_id", "question_id", "question"], "answer").problems;
}
