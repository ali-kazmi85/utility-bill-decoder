import OpenAI, {
  APIConnectionError,
  APIConnectionTimeoutError,
  AuthenticationError,
  NotFoundError,
  RateLimitError,
} from "openai";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { getApiKey, getModel } from "./config";
import { callStructured, ModelError, toModelError } from "./openai";

const headers = new Headers();

describe("config", () => {
  it("throws a clear error when the API key is missing", () => {
    expect(() => getApiKey({})).toThrow(/OPENAI_API_KEY is not set/);
    expect(() => getApiKey({ OPENAI_API_KEY: "  " })).toThrow(/OPENAI_API_KEY/);
  });

  it("reads model names from env, with record-003 defaults", () => {
    expect(getModel("extract", {})).toBe("gpt-6.2-sol");
    expect(getModel("verify", {})).toBe("gpt-6.2-astra");
    expect(getModel("answer", {})).toBe("gpt-5.4-mini");
    expect(getModel("extract", { EXTRACT_MODEL: "x-model" })).toBe("x-model");
  });
});

describe("toModelError", () => {
  it.each([
    [new AuthenticationError(401, undefined, "bad key", headers), "auth"],
    [new NotFoundError(404, undefined, "no model", headers), "model_not_found"],
    [new RateLimitError(429, undefined, "slow down", headers), "rate_limit"],
    [new APIConnectionTimeoutError(), "timeout"],
    [new APIConnectionError({ message: "reset" }), "connection"],
    [new Error("boom"), "unknown"],
  ])("maps %s to %s", (err, kind) => {
    const mapped = toModelError(err, "m1");
    expect(mapped).toBeInstanceOf(ModelError);
    expect(mapped.kind).toBe(kind);
    expect(mapped.message).toContain("m1");
  });
});

describe("callStructured", () => {
  const schema = z.object({ total: z.number() });

  function fakeClient(result: unknown): OpenAI {
    return {
      responses: {
        parse: async () => {
          if (result instanceof Error) throw result;
          return result;
        },
      },
    } as unknown as OpenAI;
  }

  const base = { model: "m1", schema, schemaName: "t", instructions: "i", input: [] };

  it("returns the parsed object", async () => {
    const client = fakeClient({ output: [], output_parsed: { total: 5 } });
    await expect(callStructured({ ...base, client })).resolves.toEqual({ total: 5 });
  });

  it("raises a refusal error", async () => {
    const client = fakeClient({
      output: [{ type: "message", content: [{ type: "refusal", refusal: "no" }] }],
      output_parsed: null,
    });
    await expect(callStructured({ ...base, client })).rejects.toMatchObject({ kind: "refusal" });
  });

  it("raises when output is empty", async () => {
    const client = fakeClient({ output: [], output_parsed: null });
    await expect(callStructured({ ...base, client })).rejects.toMatchObject({ kind: "empty_output" });
  });

  it("wraps SDK errors", async () => {
    const client = fakeClient(new RateLimitError(429, undefined, "x", headers));
    await expect(callStructured({ ...base, client })).rejects.toMatchObject({ kind: "rate_limit" });
  });
});
