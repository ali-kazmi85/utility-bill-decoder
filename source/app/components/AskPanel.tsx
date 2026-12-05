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

interface Entry {
  id: number;
  question: string;
  result?: AskResult;
  error?: PublicError;
}

let nextId = 1;

export function AskPanel({ bill, ready }: { bill: Bill; ready: boolean }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [text, setText] = useState("");
  const pending = entries.some((e) => !e.result && !e.error);

  async function run(body: { question_id?: QuestionId; question?: string }, shown: string) {
    const id = nextId++;
    setEntries((es) => [{ id, question: shown }, ...es]);
    const update = (patch: Partial<Entry>) => setEntries((es) => es.map((e) => (e.id === id ? { ...e, ...patch } : e)));
    try {
      update({ result: await ask({ bill, ...body }) });
    } catch (e) {
      update({ error: e instanceof ClientError ? e.error : { kind: "unknown", status: 500, title: "Something went wrong", message: "Please try again." } });
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = text.trim();
    if (!q || pending) return;
    setText("");
    void run({ question: q }, q);
  }

  return (
    <section className="ask" aria-labelledby="ask-heading">
      <div className="section-title">
        <Icon name="chat" size={32} />
        <div>
          <span className="eyebrow">Ask a question</span>
          <h2 id="ask-heading" className="section-heading">
            Ask about your bill
          </h2>
        </div>
      </div>
      <p>
        Answers use only what&apos;s printed on your bill. Every number is worked out in code, and estimates say how they were made.
      </p>
      {!ready && <p className="caption">Questions open once the second read has checked the values.</p>}

      <div className="quick" role="group" aria-label="Suggested questions">
        {QUESTION_IDS.map((id) => (
          <button
            key={id}
            type="button"
            className="quick-btn"
            title={STANDARD_QUESTIONS[id]}
            disabled={!ready || pending}
            onClick={() => run({ question_id: id }, STANDARD_QUESTIONS[id])}
          >
            {SHORT[id]}
          </button>
        ))}
      </div>

      <form className="ask-form" onSubmit={submit}>
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <input
          id="question"
          className="input"
          placeholder="For example: how much GST am I paying?"
          value={text}
          maxLength={500}
          disabled={!ready}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={!ready || pending || !text.trim()}>
          Ask
        </button>
      </form>

      <ol className="thread" aria-live="polite">
        {entries.map((e) => (
          <li key={e.id} className="qa">
            <p className="qa-q">{e.question}</p>
            {e.result ? (
              <>
                <p className="qa-a">{e.result.answer}</p>
                <p className="caption">
                  {e.result.estimate ? "Estimate, worked out from your bill's history. " : ""}
                  {e.result.source === "computed"
                    ? "Answer built directly from the calculation."
                    : e.result.source === "fallback"
                      ? ""
                      : "Numbers checked against your bill."}
                </p>
              </>
            ) : e.error ? (
              <ErrorPanel error={e.error} />
            ) : (
              <p className="qa-a pending">Working it out…</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
