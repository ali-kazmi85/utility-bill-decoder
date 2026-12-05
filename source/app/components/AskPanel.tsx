"use client";

import { useState } from "react";
import { QUESTION_IDS, STANDARD_QUESTIONS, type QuestionId } from "@/lib/level2/calculators";
import type { Bill } from "@/lib/schema";
import type { PublicError } from "@/lib/web/upload";
import { ask, ClientError, type AskResult } from "./client";
import { ErrorPanel } from "./ErrorPanel";
import { Icon } from "./Icon";

const SHORT: Record<QuestionId, string> = {
  Q1: "Solar or standard connection?",
  Q2: "Highest month",
  Q3: "Fuel adjustment",
  Q4: "Late payment surcharge",
  Q5: "Compared with last year",
  Q6: "Average units",
  Q7: "Summer vs winter",
  Q8: "Have I paid every bill?",
  Q9: "Last 3 months",
  Q10: "Next month's units",
  Q11: "Monthly set-aside",
  Q12: "Next bill estimate",
};

/** Shown under the amount payable: the questions people ask first. */
const FIRST: QuestionId[] = ["Q12", "Q6", "Q4", "Q8"];

interface Entry {
  id: number;
  question: string;
  result?: AskResult;
  error?: PublicError;
}

let nextId = 1;

export interface Questions {
  entries: Entry[];
  pending: boolean;
  askStandard: (id: QuestionId) => void;
  askFree: (q: string) => void;
  clear: () => void;
}

/** Question thread state, shared by the quick questions near the top and the full panel. */
export function useQuestions(bill: Bill | null): Questions {
  const [entries, setEntries] = useState<Entry[]>([]);
  const pending = entries.some((e) => !e.result && !e.error);

  async function run(body: { question_id?: QuestionId; question?: string }, shown: string) {
    if (!bill) return;
    const id = nextId++;
    setEntries((es) => [{ id, question: shown }, ...es]);
    const update = (patch: Partial<Entry>) => setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    try {
      update({ result: await ask({ bill, ...body }) });
    } catch (e) {
      update({ error: e instanceof ClientError ? e.error : { kind: "unknown", status: 500, title: "Something went wrong", message: "Please try again." } });
    }
  }

  return {
    entries,
    pending,
    askStandard: (id) => void run({ question_id: id }, STANDARD_QUESTIONS[id]),
    askFree: (q) => void run({ question: q }, q),
    clear: () => setEntries([]),
  };
}

function QuestionButton({ id, q, then }: { id: QuestionId; q: Questions; then?: () => void }) {
  return (
    <button
      type="button"
      className="quick-btn"
      disabled={q.pending}
      onClick={() => {
        q.askStandard(id);
        then?.();
      }}
    >
      <span className="q-short">{SHORT[id]}</span>
      <span className="q-long">{STANDARD_QUESTIONS[id]}</span>
    </button>
  );
}

/** Scrolls to the newest answer (the thread lists newest first), not just the section, so a phone shows it. */
function goToAnswers() {
  (document.querySelector("#ask .qa") ?? document.getElementById("ask"))?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

/** A few questions right under the amount payable; asking one (here or in the full list) jumps to the answer. */
export function QuickQuestions({ q }: { q: Questions }) {
  return (
    <div className="quick-top">
      <p className="quick-top-label">Ask about this bill</p>
      <div className="quick" role="group" aria-label="Common questions">
        {FIRST.map((id) => (
          <QuestionButton key={id} id={id} q={q} then={() => setTimeout(goToAnswers, 50)} />
        ))}
        <a className="quick-more" href="#ask">
          More questions
        </a>
      </div>
    </div>
  );
}

export function AskPanel({ q }: { q: Questions }) {
  const [text, setText] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t || q.pending) return;
    setText("");
    q.askFree(t);
  }

  return (
    <section className="ask" id="ask" aria-labelledby="ask-heading">
      <div className="section-title">
        <Icon name="chat" size={32} />
        <div>
          <span className="eyebrow">Questions</span>
          <h2 id="ask-heading" className="section-heading">
            Ask about your bill
          </h2>
        </div>
      </div>
      <p>Answers use only what&apos;s printed on your bill. Every number is worked out in code, and estimates say how they were made.</p>

      <form className="ask-form" onSubmit={submit}>
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <input
          id="question"
          className="input"
          placeholder="How much GST am I paying?"
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={q.pending || !text.trim()}>
          Ask
        </button>
      </form>

      <ol className="thread" aria-live="polite">
        {q.entries.map((e) => (
          <li key={e.id} className="qa">
            <p className="qa-q">{e.question}</p>
            {e.result ? (
              <>
                <p className="qa-a">{e.result.answer}</p>
                {(e.result.estimate || e.result.source !== "fallback") && (
                  <p className="caption">
                    {e.result.estimate ? "Estimate, worked out from your bill's history. " : ""}
                    {e.result.source === "computed" ? "Answer built directly from the calculation." : e.result.source === "model" ? "Numbers checked against your bill." : ""}
                  </p>
                )}
              </>
            ) : e.error ? (
              <ErrorPanel error={e.error} />
            ) : (
              <p className="qa-a pending">Working it out…</p>
            )}
          </li>
        ))}
      </ol>

      <p className="quick-top-label">{q.entries.length ? "More questions" : "Or pick a question"}</p>
      <div className="quick" role="group" aria-label="Suggested questions">
        {QUESTION_IDS.map((id) => (
          <QuestionButton key={id} id={id} q={q} then={() => setTimeout(goToAnswers, 50)} />
        ))}
      </div>
    </section>
  );
}
