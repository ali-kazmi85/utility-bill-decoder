/**
 * Thin wrapper around the OpenAI SDK.
 * - Retries with exponential backoff (SDK built-in: 408/409/429/5xx and connection errors).
 * - A per-request timeout.
 * - Errors translated into one `ModelError` type with a plain-language message,
 *   safe to show in the UI (no request bodies, no bill content).
 */
import { AsyncLocalStorage } from "node:async_hooks";
import OpenAI, {
  APIConnectionError,
  APIConnectionTimeoutError,
  APIError,
  AuthenticationError,
  BadRequestError,
  NotFoundError,
  PermissionDeniedError,
  RateLimitError,
} from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { ResponseInput } from "openai/resources/responses/responses";
import type { z } from "zod";
import { ConfigError, getApiKey } from "./config";

export const DEFAULT_TIMEOUT_MS = 120_000;
export const DEFAULT_MAX_RETRIES = 4;

export type ModelErrorKind =
  | "missing_key"
  | "auth"
  | "model_not_found"
  | "rate_limit"
  | "timeout"
  | "connection"
  | "bad_request"
  | "refusal"
  | "empty_output"
  | "unknown";

export class ModelError extends Error {
  constructor(
    public readonly kind: ModelErrorKind,
    message: string,
    public readonly model?: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "ModelError";
  }
}

let cached: OpenAI | undefined;

/**
 * A visitor's own key for one request (bring-your-own-key, record 010 §9).
 * Scoped with AsyncLocalStorage so the pipeline's `getClient()` calls pick it up
 * without threading a client through; never cached beyond the scope, never logged.
 */
const scoped = new AsyncLocalStorage<{ apiKey: string; client?: OpenAI }>();

export function withApiKey<T>(apiKey: string, fn: () => Promise<T>): Promise<T> {
  return scoped.run({ apiKey }, fn);
}

export function getClient(): OpenAI {
  const scope = scoped.getStore();
  if (scope) {
    scope.client ??= new OpenAI({ apiKey: scope.apiKey, maxRetries: DEFAULT_MAX_RETRIES, timeout: DEFAULT_TIMEOUT_MS });
    return scope.client;
  }
  if (!cached) {
    let apiKey: string;
    try {
      apiKey = getApiKey();
    } catch (err) {
      if (err instanceof ConfigError) throw new ModelError("missing_key", err.message);
      throw err;
    }
    cached = new OpenAI({ apiKey, maxRetries: DEFAULT_MAX_RETRIES, timeout: DEFAULT_TIMEOUT_MS });
  }
  return cached;
}

/** Map any error thrown by the SDK to a `ModelError` with a clear message. */
export function toModelError(err: unknown, model?: string): ModelError {
  if (err instanceof ModelError) return err;
  const on = model ? ` (model ${model})` : "";
  const wrap = (kind: ModelErrorKind, message: string) =>
    new ModelError(kind, message, model, { cause: err });

  // Order matters: subclasses before their parents.
  if (err instanceof APIConnectionTimeoutError) return wrap("timeout", `The model request timed out${on}. Try again.`);
  if (err instanceof APIConnectionError) return wrap("connection", `Couldn't reach the OpenAI API${on}. Check your connection and try again.`);
  if (err instanceof AuthenticationError || err instanceof PermissionDeniedError)
    return wrap("auth", `The OpenAI API key was rejected${on}. Check OPENAI_API_KEY.`);
  if (err instanceof NotFoundError) return wrap("model_not_found", `Model not found or not available to this key${on}. Check the model env vars.`);
  if (err instanceof RateLimitError) return wrap("rate_limit", `The OpenAI API rate limit or quota was reached${on}. Wait a moment and try again.`);
  if (err instanceof BadRequestError) return wrap("bad_request", `The model rejected the request${on}: ${err.message}`);
  if (err instanceof APIError) return wrap("unknown", `The OpenAI API returned an error${on}: ${err.message}`);
  const message = err instanceof Error ? err.message : String(err);
  return wrap("unknown", `Model call failed${on}: ${message}`);
}

export interface StructuredCallOptions<S extends z.ZodType> {
  model: string;
  schema: S;
  schemaName: string;
  instructions: string;
  input: ResponseInput;
  /** Reasoning effort for reasoning models; omitted means the model default. */
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high" | "xhigh";
  timeoutMs?: number;
  client?: OpenAI;
}

export interface StructuredResult<T> {
  output: T;
  usage: { input_tokens: number; output_tokens: number } | null;
}

/** Call the Responses API with a strict structured-output schema and return the parsed object. */
export async function callStructured<S extends z.ZodType>(
  opts: StructuredCallOptions<S>,
): Promise<z.infer<S>> {
  return (await callStructuredWithUsage(opts)).output;
}

/** As `callStructured`, also returning token usage (for eval cost reporting). */
export async function callStructuredWithUsage<S extends z.ZodType>(
  opts: StructuredCallOptions<S>,
): Promise<StructuredResult<z.infer<S>>> {
  const client = opts.client ?? getClient();
  let response;
  try {
    response = await client.responses.parse(
      {
        model: opts.model,
        instructions: opts.instructions,
        input: opts.input,
        ...(opts.reasoningEffort ? { reasoning: { effort: opts.reasoningEffort } } : {}),
        text: { format: zodTextFormat(opts.schema, opts.schemaName) },
      },
      { timeout: opts.timeoutMs ?? DEFAULT_TIMEOUT_MS },
    );
  } catch (err) {
    throw toModelError(err, opts.model);
  }

  for (const item of response.output ?? []) {
    if (item.type !== "message") continue;
    for (const part of item.content) {
      if (part.type === "refusal") {
        throw new ModelError("refusal", `The model declined to answer (model ${opts.model}).`, opts.model);
      }
    }
  }
  if (response.output_parsed == null) {
    throw new ModelError("empty_output", `The model returned no structured output (model ${opts.model}).`, opts.model);
  }
  const usage = response.usage
    ? { input_tokens: response.usage.input_tokens, output_tokens: response.usage.output_tokens }
    : null;
  return { output: response.output_parsed as z.infer<S>, usage };
}
