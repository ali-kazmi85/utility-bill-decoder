import { useState } from "react";
import { looksLikeKey } from "@/lib/web/upload";

/**
 * Bring your own key (record 010 §9): shown only when the server has no OPENAI_API_KEY.
 * The key stays in this tab (sessionStorage) and goes only to this app's API with each request.
 */
export function KeyPanel({ current, onChange }: { current: string | null; onChange: (key: string | null) => void }) {
  const [draft, setDraft] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  if (current) {
    return (
      <div className="key-panel key-set">
        <p>
          Using your OpenAI key ending <code>…{current.slice(-4)}</code>.
        </p>
        <button type="button" className="link-btn" onClick={() => onChange(null)}>
          Remove key
        </button>
      </div>
    );
  }

  return (
    <form
      className="key-panel"
      onSubmit={(e) => {
        e.preventDefault();
        const key = draft.trim();
        if (!looksLikeKey(key)) {
          setProblem("That doesn't look like an OpenAI API key. Keys start with \"sk-\".");
          return;
        }
        setProblem(null);
        setDraft("");
        onChange(key);
      }}
    >
      <label htmlFor="openai-key" className="key-label">
        Your OpenAI API key
      </label>
      <p className="caption">
        This copy of the app has no key of its own, so reading a bill uses yours. It stays in this browser tab, is sent only with your requests to
        this app, and is never saved or logged on the server.
      </p>
      <div className="ask-form">
        <input
          id="openai-key"
          className="input"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="sk-…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? "openai-key-problem" : undefined}
        />
        <button type="submit" className="btn btn-secondary" disabled={!draft.trim()}>
          Use this key
        </button>
      </div>
      {problem && (
        <p id="openai-key-problem" className="key-problem" role="alert">
          {problem}
        </p>
      )}
    </form>
  );
}
