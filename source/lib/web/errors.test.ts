import { describe, expect, it } from "vitest";
import { ImageError } from "../image";
import { ModelError } from "../openai";
import { publicError, uploadProblem, resizePlan, MAX_UPLOAD_BYTES } from "./errors";

describe("publicError", () => {
  it("explains a missing API key with the fix", () => {
    const e = publicError(new ModelError("missing_key", "OPENAI_API_KEY is not set."));
    expect(e.kind).toBe("missing_key");
    expect(e.status).toBe(503);
    expect(e.message).toMatch(/OPENAI_API_KEY/);
  });

  it("passes through safe model messages for rate limits and timeouts", () => {
    expect(publicError(new ModelError("rate_limit", "The OpenAI API rate limit was reached. Wait.")).message).toMatch(/rate limit/);
    expect(publicError(new ModelError("timeout", "The model request timed out. Try again.")).kind).toBe("model");
  });

  it("hides raw API error text", () => {
    const e = publicError(new ModelError("bad_request", "The model rejected the request: secret detail"));
    expect(e.message).not.toMatch(/secret/);
  });

  it("maps unreadable images", () => {
    const e = publicError(new ImageError("The file isn't a readable image."));
    expect(e.kind).toBe("unreadable");
    expect(e.status).toBe(422);
  });

  it("hides unknown errors", () => {
    const e = publicError(new Error("ENOENT /Users/someone/file"));
    expect(e.kind).toBe("unknown");
    expect(e.message).not.toMatch(/ENOENT/);
  });
});

describe("uploadProblem", () => {
  it("accepts a normal photo", () => {
    expect(uploadProblem({ size: 1_000_000, type: "image/jpeg" })).toBeNull();
  });

  it("rejects oversized, empty and non-image files", () => {
    expect(uploadProblem({ size: MAX_UPLOAD_BYTES + 1, type: "image/png" })?.kind).toBe("too_large");
    expect(uploadProblem({ size: 0, type: "image/png" })?.kind).toBe("unreadable");
    expect(uploadProblem({ size: 100, type: "application/pdf" })?.kind).toBe("unsupported");
  });
});

describe("resizePlan", () => {
  it("keeps small images as they are", () => {
    expect(resizePlan(1600, 2200, 900_000)).toEqual({ reencode: false, width: 1600, height: 2200 });
  });

  it("scales the long side down to the limit", () => {
    expect(resizePlan(4000, 3000, 2_000_000)).toEqual({ reencode: true, width: 3200, height: 2400 });
  });

  it("re-encodes large files even when the size is fine", () => {
    expect(resizePlan(3000, 2000, 6_000_000)).toEqual({ reencode: true, width: 3000, height: 2000 });
  });
});
