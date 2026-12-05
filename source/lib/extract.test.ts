import { describe, expect, it } from "vitest";
import { providerFromFileName } from "./extract";
import { loadPrompt, parsePrompt } from "./prompts";

describe("providerFromFileName", () => {
  it.each([
    ["KESC_0008.png", "KE"],
    ["bills/LESCO_0006.png", "LESCO"],
    ["/x/y/IESCO_0004.jpg", "IESCO"],
    ["iesco_0002.jpg", "IESCO"],
    ["my-bill.png", null],
    ["KESCO.png", null],
  ])("%s → %s", (name, provider) => {
    expect(providerFromFileName(name)).toBe(provider);
  });
});

describe("prompts", () => {
  it("reads the version header and strips it from the text", () => {
    const p = parsePrompt("x", "<!-- version: 3 -->\nHello\n");
    expect(p).toEqual({ name: "x", version: "3", text: "Hello" });
  });

  it("rejects a prompt without a version header", () => {
    expect(() => parsePrompt("x", "Hello")).toThrow(/version/);
  });

  it("loads the extraction prompt from prompts/", () => {
    const p = loadPrompt("extract");
    expect(p.version).toMatch(/^\d+$/);
    expect(p.text).toContain("Copy, don't compute");
  });
});
