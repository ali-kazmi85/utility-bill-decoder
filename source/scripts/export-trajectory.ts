/**
 * Export the Claude Code session transcripts to readable, redacted Markdown for the
 * submission's LLM trajectory (guide §8.4). Output: docs/trajectory/sessions/ + prompts.md.
 *
 *   npm run trajectory
 *   npm run trajectory -- --transcripts <dir> --redact <file>
 *
 * Sessions are listed in docs/trajectory/sessions.json (in order). Redaction:
 *   - literal strings from the redact file (git-ignored, default context/trajectory-redact.txt),
 *     one per line, for names, addresses and other identifiers seen in the transcripts;
 *   - patterns: API keys, e-mail addresses, CNICs, phone numbers, digit runs of 8+ (reference,
 *     consumer, account and meter numbers), the home directory path.
 * Images, system reminders, harness metadata and empty thinking blocks are dropped; long tool
 * inputs and results are truncated.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const APP_ROOT = path.resolve(import.meta.dirname, "..");
const REPO_ROOT = path.resolve(APP_ROOT, "..");
const OUT_DIR = path.join(APP_ROOT, "docs/trajectory");
const MAX_INPUT = 4000;
const MAX_RESULT = 2500;

const { values: args } = parseArgs({
  options: {
    transcripts: {
      type: "string",
      default: path.join(os.homedir(), ".claude/projects/-Users-alikazmi-code-app-challenge-01"),
    },
    redact: { type: "string", default: path.join(REPO_ROOT, "context/trajectory-redact.txt") },
  },
});

type Highlight = { find: string; title: string; why: string };
type Session = { id: string; title: string; note?: string; highlights?: Highlight[] };
const sessions: Session[] = JSON.parse(readFileSync(path.join(OUT_DIR, "sessions.json"), "utf8"));

const literals = existsSync(args.redact)
  ? readFileSync(args.redact, "utf8")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"))
      .sort((a, b) => b.length - a.length)
  : [];

const home = os.homedir();
export function redact(text: string): string {
  let t = text.split(home).join("~");
  for (const lit of literals) {
    const escaped = lit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    // whole numbers only match on their own, so "1712" doesn't hit "17120"
    const pattern = /^\d+$/.test(lit) ? `(?<!\\d)${escaped}(?!\\d)` : escaped;
    t = t.replace(new RegExp(pattern, "gi"), "[redacted]");
  }
  return t
    .replace(/sk-[A-Za-z0-9_-]{16,}/g, "[api-key]")
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (m) =>
      /noreply@anthropic\.com$/.test(m) ? m : "[email]",
    )
    .replace(/\b\d{5}-\d{7}-\d\b/g, "[cnic]")
    .replace(/(?<![\w.])(?:\+92|0)3\d{2}[- ]?\d{7}\b/g, "[phone]")
    .replace(/(?<![\w.-])\d(?:[ -]?\d){7,}(?![\w.])/g, (m) =>
      // keep dates/times like 2026-12-05 and plain timestamps out of it: only digit runs
      /^\d{4}-\d{2}-\d{2}/.test(m) ? m : "[number]",
    );
}

function truncate(s: string, max: number): string {
  return s.length <= max ? s : `${s.slice(0, max)}\n… [${s.length - max} more characters truncated]`;
}

function stripReminders(s: string): string {
  return s
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "")
    .replace(/<local-command-caveat>[\s\S]*?<\/local-command-caveat>/g, "")
    .replace(/<command-message>[\s\S]*?<\/command-message>/g, "")
    .replace(/<command-name>([\s\S]*?)<\/command-name>/g, "$1")
    .replace(/<command-args>([\s\S]*?)<\/command-args>/g, "$1")
    .replace(/<local-command-stdout>[\s\S]*?<\/local-command-stdout>/g, "")
    .trim();
}

type Block = {
  type: string;
  text?: string;
  name?: string;
  input?: unknown;
  content?: unknown;
  id?: string;
  tool_use_id?: string;
};

function resultText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c: Block) => (c.type === "text" ? (c.text ?? "") : c.type === "image" ? "[image omitted]" : `[${c.type}]`))
      .join("\n");
  }
  return "";
}

function fence(s: string): string {
  const ticks = s.includes("```") ? "````" : "```";
  return `${ticks}\n${s}\n${ticks}`;
}

function toolSummary(name: string, input: Record<string, unknown>): string {
  const pick = input.description ?? input.file_path ?? input.pattern ?? input.url ?? input.query ?? input.action;
  return pick ? `${name}: ${String(pick).split("\n")[0].slice(0, 120)}` : name;
}

type Entry = {
  type: string;
  message?: { role: string; content: string | Block[] };
  origin?: { kind: string };
  isMeta?: boolean;
  timestamp?: string;
  attachment?: { type: string; prompt?: string };
};

/** ISO timestamp → "Sat 2026-12-05 13:30 PKT" (UTC+5, no daylight saving). */
export function toPkt(iso: string): string {
  if (!iso) return "";
  const d = new Date(Date.parse(iso) + 5 * 3600_000);
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getUTCDay()];
  return `${day} ${d.toISOString().slice(0, 16).replace("T", " ")} PKT`;
}

export function renderTranscript(lines: Entry[]): { blocks: string[]; prompts: string[] } {
  const out: string[] = [];
  const prompts: string[] = [];
  for (const e of lines) {
    if (e.type === "attachment" && e.attachment?.type === "queued_command" && e.attachment.prompt) {
      const p = redact(stripReminders(String(e.attachment.prompt)));
      if (p) {
        prompts.push(p);
        out.push(`### 🧑 User (sent while Claude was working)\n\n${p}\n`);
      }
      continue;
    }
    if ((e.type !== "user" && e.type !== "assistant") || !e.message || e.isMeta) continue;
    const { role, content } = e.message;
    if (role === "user") {
      if (typeof content === "string") {
        const p = redact(stripReminders(content));
        if (!p || p === "/clear" || p.startsWith("<task-notification")) continue;
        if (p.startsWith("<agent-message")) {
          out.push(`### 🤖 Subagent report\n\n${p.replace(/<\/?agent-message[^>]*>/g, "").trim()}\n`);
          continue;
        }
        prompts.push(p);
        out.push(`### 🧑 User\n\n${p}\n`);
        continue;
      }
      for (const b of content) {
        if (b.type === "text") {
          const p = redact(stripReminders(b.text ?? ""));
          if (!p || p.startsWith("[Request interrupted")) continue;
          prompts.push(p);
          out.push(`### 🧑 User\n\n${p}\n`);
        } else if (b.type === "tool_result") {
          const r = redact(stripReminders(resultText(b.content)));
          if (/^(User has answered your questions|Your questions have been answered|The user answered)/.test(r)) {
            prompts.push(`(answer to Claude's question) ${r}`);
            out.push(`### 🧑 User (answer to Claude's question)\n\n${r}\n`);
            continue;
          }
          out.push(`<details><summary>Result</summary>\n\n${fence(truncate(r || "(empty)", MAX_RESULT))}\n\n</details>\n`);
        } else if (b.type === "image") {
          out.push(`_[image omitted]_\n`);
        }
      }
    } else if (role === "assistant" && Array.isArray(content)) {
      for (const b of content) {
        if (b.type === "text" && b.text?.trim()) {
          out.push(`### 🤖 Claude\n\n${redact(b.text.trim())}\n`);
        } else if (b.type === "tool_use") {
          const input = (b.input ?? {}) as Record<string, unknown>;
          const body = redact(JSON.stringify(input, null, 2));
          out.push(
            `<details><summary>🔧 ${redact(toolSummary(b.name ?? "tool", input)).replace(/</g, "&lt;")}</summary>\n\n${fence(truncate(body, MAX_INPUT))}\n\n</details>\n`,
          );
        }
      }
    }
  }
  return { blocks: out, prompts };
}

function readJsonl(file: string): Entry[] {
  return readFileSync(file, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Entry);
}

function main() {
  const sessionsDir = path.join(OUT_DIR, "sessions");
  mkdirSync(sessionsDir, { recursive: true });
  const allPrompts: string[] = [];
  const index: string[] = [];
  const highlights: string[] = [];
  sessions.forEach((s, i) => {
    const file = path.join(args.transcripts, `${s.id}.jsonl`);
    const entries = readJsonl(file);
    const first = entries.find((e) => e.timestamp)?.timestamp ?? "";
    const { blocks, prompts } = renderTranscript(entries);
    const name = `${String(i + 1).padStart(2, "0")}-${s.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.md`;
    // Anchor each highlight at the first block that contains its snippet.
    for (const h of s.highlights ?? []) {
      const at = blocks.findIndex((b) => b.includes(h.find));
      if (at < 0) throw new Error(`${s.title}: highlight snippet not found: ${h.find}`);
      const id = `h${highlights.length + 1}`;
      blocks[at] = `<a id="${id}"></a>\n\n${blocks[at]}`;
      highlights.push(`${highlights.length + 1}. **[${h.title}](sessions/${name}#${id})** (${s.title.split(" ")[0]}). ${h.why}`);
    }
    const parts = [`# ${s.title}\n`, `Session \`${s.id}\`, started ${toPkt(first)}.${s.note ? ` ${s.note}` : ""}\n`, blocks.join("\n")];

    const subDir = path.join(args.transcripts, s.id, "subagents");
    if (existsSync(subDir)) {
      for (const f of readdirSync(subDir).filter((f) => f.endsWith(".jsonl")).sort()) {
        const metaFile = path.join(subDir, f.replace(/\.jsonl$/, ".meta.json"));
        const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, "utf8")) : {};
        const sub = renderTranscript(readJsonl(path.join(subDir, f)));
        parts.push(
          `\n---\n\n## Subagent: ${meta.agentType ?? "agent"} (${meta.model ?? "model unknown"}): ${redact(meta.description ?? "")}\n\n${sub.blocks.join("\n")}`,
        );
      }
    }

    writeFileSync(path.join(sessionsDir, name), parts.join("\n"));
    index.push(`| ${i + 1} | [${s.title}](sessions/${name}) | ${toPkt(first)} | ${prompts.length} |`);
    allPrompts.push(`## ${s.title}\n\n${prompts.map((p) => `- ${p.replace(/\n/g, "\n  ")}`).join("\n")}\n`);
    console.log(`${name}: ${prompts.length} prompts`);
  });
  writeFileSync(
    path.join(OUT_DIR, "prompts.md"),
    `# Coding agent prompts\n\nEvery prompt typed to Claude Code, in order, per session (redacted as in the session files).\n\n${allPrompts.join("\n")}`,
  );
  writeFileSync(
    path.join(OUT_DIR, "README.md"),
    `# LLM trajectory

The whole solution was built with **Claude Code** (model \`claude-opus-5-5\`; one web-fetch subagent on \`claude-haiku-5-5\`), one session per milestone in [PLAN.md](../../../PLAN.md).
This folder holds that interaction history, generated by \`npm run trajectory\` ([scripts/export-trajectory.ts](../../scripts/export-trajectory.ts)) from the Claude Code transcripts. Times are Pakistan time (PKT, UTC+5).

## How we worked

- **Plan first, then one session per milestone.** The planning session (M0) is where most of the human direction happened: the approach was chosen from three options, models were tested on the training bills before being picked, the rules of the challenge went into [CLAUDE.md](../../../CLAUDE.md), every design choice went into a [decision record](../decisions/README.md), and the work was split into milestones in [PLAN.md](../../../PLAN.md).
- **That is why later sessions open with just "start M4".** Each new session read the plan, CLAUDE.md and the relevant decision records, so the instructions were already written down. Claude stopped and asked when a choice was the human's to make (bill layout mapping, how to interpret ambiguous Level 2 questions, making the repo public), and those answers are in the sessions and in [prompts.md](prompts.md).
- **The human checked the work, not just the code.** Golden values for the training bills were drafted by Claude and checked by hand against the images before they were used to measure extraction. The human also asked for a UI/UX review of the finished app and decided which fixes to make.
- **Claude did the building and the measuring.** All code, tests (written first for deterministic logic), prompts and docs were written by Claude Code; every prompt or model change was measured on the golden bills before being adopted, and the results are in the decision records.
- **Division of labour inside the product follows the same idea.** The models read the bill and phrase answers; code checks the reading and computes every number ([record 001](../decisions/001-architecture.md)).

## Highlights

Moments worth reading, in order. Each link jumps to that point in the session.

${highlights.join("\n")}

| What | Where |
|---|---|
| Coding agent prompts (every prompt typed, plus answers to Claude's questions) | [prompts.md](prompts.md) |
| Full sessions: prompts, Claude's replies, tool calls and (truncated) results | [sessions/](sessions/) |
| AI API prompts used by the solution (versioned) | [../../prompts/](../../prompts/) |
| Planning-phase model-comparison scripts and their API prompts | [model-comparison/](model-comparison/) |

## Sessions

| # | Session | Started | Prompts |
|---|---|---|---|
${index.join("\n")}

## How the export was made

- Included: every session from planning onwards, in order, and subagent transcripts.
- Left out: images (bills and screenshots), system reminders and harness metadata. Extended thinking was not stored by the tool. One earlier session that only checked which API key in \`.env\` was valid is excluded, because it handled the keys.
- Truncated: tool inputs over ${MAX_INPUT} characters and tool results over ${MAX_RESULT}.
- Redacted: personal identifiers (names, addresses, reference, consumer, account and meter numbers, CNICs, phone numbers, e-mail addresses), API keys and the home-directory path. One of the research sample bills was not redacted at the source; its details were never written into the conversation and are on the redaction list as a precaution. Digit runs of 8 or more become \`[number]\`, which also hits a few harmless numbers such as temporary-folder names.
`,
  );
}

main();
