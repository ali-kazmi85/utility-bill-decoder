/**
 * Runtime configuration read from environment variables.
 * Every variable read here must be listed in `.env.example`.
 * Model choices are explained in docs/decisions/003-model-selection.md.
 */

export type ModelRole = "extract" | "verify" | "answer";

const MODEL_ENV: Record<ModelRole, { name: string; fallback: string }> = {
  extract: { name: "EXTRACT_MODEL", fallback: "gpt-6.2-sol" },
  verify: { name: "VERIFY_MODEL", fallback: "gpt-6.2-astra" },
  answer: { name: "ANSWER_MODEL", fallback: "gpt-5.4-mini" },
};

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

type Env = Record<string, string | undefined>;

export function getApiKey(env: Env = process.env): string {
  const key = env.OPENAI_API_KEY?.trim();
  if (!key) {
    throw new ConfigError(
      "OPENAI_API_KEY is not set. Copy .env.example to .env and add your key.",
    );
  }
  return key;
}

export function getModel(role: ModelRole, env: Env = process.env): string {
  const { name, fallback } = MODEL_ENV[role];
  return env[name]?.trim() || fallback;
}
