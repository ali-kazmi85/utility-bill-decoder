import { AuthenticationError, NotFoundError } from "openai";
import { describe, expect, it } from "vitest";
import { getClient, ModelError, toModelError, withApiKey } from "../openai";
import { byokError, KEY_HEADER, looksLikeKey, resolveKey } from "./byok";

const KEY = "sk-proj-" + "a".repeat(40);
const req = (key?: string) => new Request("http://x/api", { method: "POST", headers: key === undefined ? {} : { [KEY_HEADER]: key } });

describe("looksLikeKey", () => {
  it("accepts OpenAI-style keys and rejects junk", () => {
    expect(looksLikeKey(KEY)).toBe(true);
    expect(looksLikeKey("sk-" + "b".repeat(30))).toBe(true);
    expect(looksLikeKey("")).toBe(false);
    expect(looksLikeKey("hello")).toBe(false);
    expect(looksLikeKey("sk-short")).toBe(false);
    expect(looksLikeKey("sk-has space " + "c".repeat(30))).toBe(false);
    expect(looksLikeKey("sk-" + "d".repeat(400))).toBe(false);
  });
});

describe("resolveKey", () => {
  it("uses the server key when one is set, ignoring the header", () => {
    expect(resolveKey(req(KEY), { OPENAI_API_KEY: "sk-server" })).toEqual({ source: "server" });
  });

  it("uses the visitor's key when the server has none", () => {
    expect(resolveKey(req(KEY), {})).toEqual({ source: "visitor", key: KEY });
    expect(resolveKey(req(`  ${KEY} `), { OPENAI_API_KEY: " " })).toEqual({ source: "visitor", key: KEY });
  });

  it("returns a missing-key error when neither is available", () => {
    const r = resolveKey(req(), {});
    expect("error" in r && r.error.kind).toBe("missing_key");
    expect("error" in r && r.error.status).toBe(401);
  });

  it("rejects a malformed visitor key before any model call", () => {
    const r = resolveKey(req("not-a-key"), {});
    expect("error" in r && r.error.kind).toBe("key_rejected");
  });
});

describe("byokError", () => {
  it("words a rejected key as the visitor's key, not the server env var", () => {
    const e = byokError(toModelError(new AuthenticationError(401, undefined, "bad", new Headers()), "m1"));
    expect(e?.kind).toBe("key_rejected");
    expect(e?.message).not.toMatch(/OPENAI_API_KEY|\.env/);
  });

  it("names the model the visitor's key can't use", () => {
    const e = byokError(toModelError(new NotFoundError(404, undefined, "no", new Headers()), "gpt-x"));
    expect(e?.kind).toBe("model");
    expect(e?.message).toContain("gpt-x");
    expect(e?.message).not.toMatch(/env/);
  });

  it("leaves other errors to the normal mapping", () => {
    expect(byokError(new ModelError("timeout", "slow"))).toBeNull();
    expect(byokError(new Error("x"))).toBeNull();
  });
});

describe("withApiKey", () => {
  it("gives getClient the scoped key inside, and a fresh client per scope", async () => {
    const a = await withApiKey("sk-one" + "x".repeat(30), async () => getClient());
    const b = await withApiKey("sk-two" + "x".repeat(30), async () => getClient());
    expect(a.apiKey).toBe("sk-one" + "x".repeat(30));
    expect(b.apiKey).toBe("sk-two" + "x".repeat(30));
  });

  it("reuses one client within a scope", async () => {
    await withApiKey(KEY, async () => {
      expect(getClient()).toBe(getClient());
    });
  });

  it("keeps the key across awaits inside the scope", async () => {
    const key = await withApiKey(KEY, async () => {
      await new Promise((r) => setTimeout(r, 5));
      return getClient().apiKey;
    });
    expect(key).toBe(KEY);
  });
});
