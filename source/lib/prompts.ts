/**
 * Prompts live in versioned Markdown files under `prompts/` (they are part of the
 * submission trajectory). The first line of each file is `<!-- version: N -->`.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

export interface Prompt {
  name: string;
  version: string;
  text: string;
}

const cache = new Map<string, Prompt>();

export function parsePrompt(name: string, raw: string): Prompt {
  const m = /^<!--\s*version:\s*([\w.-]+)\s*-->\s*\n/.exec(raw);
  if (!m) throw new Error(`Prompt "${name}" must start with <!-- version: N -->`);
  return { name, version: m[1], text: raw.slice(m[0].length).trim() };
}

/** Load `prompts/<name>.md`, relative to the app root (the `source/` folder). */
export function loadPrompt(name: string, root = process.cwd()): Prompt {
  const key = `${root}:${name}`;
  let p = cache.get(key);
  if (!p) {
    p = parsePrompt(name, readFileSync(path.join(root, "prompts", `${name}.md`), "utf8"));
    cache.set(key, p);
  }
  return p;
}
