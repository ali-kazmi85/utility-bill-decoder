/**
 * Bring your own key (record 010 §9). When the server has no OPENAI_API_KEY (the
 * public deployment), each request carries the visitor's key in a header; it is used
 * for that request only and never stored or logged. A server key, when set, wins.
 */
import { ModelError, withApiKey } from "../openai";
import { publicError } from "./errors";
import { err, KEY_HEADER, looksLikeKey, type PublicError } from "./upload";

export { KEY_HEADER, looksLikeKey };

type Env = Record<string, string | undefined>;

export type KeyResolution = { source: "server" } | { source: "visitor"; key: string } | { error: PublicError };

export const NEEDS_KEY = err("missing_key", 401, "Add your OpenAI API key", "This copy of the app has no key of its own. Enter your OpenAI API key above to read a bill.");
const MALFORMED = err("key_rejected", 401, "That doesn't look like an OpenAI API key", "Keys start with \"sk-\". Copy the whole key from the OpenAI dashboard and try again.");

export function serverHasKey(env: Env = process.env): boolean {
  return Boolean(env.OPENAI_API_KEY?.trim());
}

export function resolveKey(request: Request, env: Env = process.env): KeyResolution {
  if (serverHasKey(env)) return { source: "server" };
  const key = request.headers.get(KEY_HEADER)?.trim();
  if (!key) return { error: NEEDS_KEY };
  if (!looksLikeKey(key)) return { error: MALFORMED };
  return { source: "visitor", key };
}

/** Errors caused by the visitor's key, worded for them (the normal mapping talks about server env vars). */
export function byokError(e: unknown): PublicError | null {
  if (!(e instanceof ModelError)) return null;
  if (e.kind === "auth")
    return err("key_rejected", 401, "Your OpenAI API key was rejected", "Check the key is complete and still active in the OpenAI dashboard, then enter it again.");
  if (e.kind === "model_not_found")
    return err("model", 403, "Your key can't use the model this app needs", `Your OpenAI project doesn't have access to ${e.model ?? "the required model"}. Enable it for the key's project, or use another key.`);
  return null;
}

/** Run `fn` with the resolved key: the server's own, or the visitor's scoped to this call. */
export function runWithKey<T>(resolved: { source: "server" } | { source: "visitor"; key: string }, fn: () => Promise<T>): Promise<T> {
  return resolved.source === "visitor" ? withApiKey(resolved.key, fn) : fn();
}

/** The visitor-facing error for `e`: BYOK wording when their key caused it, else the normal mapping. */
export function requestError(e: unknown, source: "server" | "visitor"): PublicError {
  return (source === "visitor" && byokError(e)) || publicError(e);
}
