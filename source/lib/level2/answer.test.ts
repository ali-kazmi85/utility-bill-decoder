import { describe, expect, it, vi } from "vitest";
import { answerQuestion, type Phrase } from "./answer";
import { kesc0008 } from "./fixtures";

describe("answerQuestion (recorded phraser, no live API)", () => {
  it("uses a model answer that passes the guards", async () => {
    const phrase: Phrase = vi.fn(async () => "Yes. You used 151 units this April 2026, 10 more than the 141 in April 2025 (7.1% higher).");
    const a = await answerQuestion(kesc0008(), "Q5", phrase);
    expect(a.source).toBe("model");
    expect(a.answer).toMatch(/151/);
    expect(phrase).toHaveBeenCalledTimes(1);
  });

  it("retries once with the problems, then accepts a fixed answer", async () => {
    const phrase = vi.fn<Phrase>()
      .mockResolvedValueOnce("Yes, about 8% more.")
      .mockResolvedValueOnce("Yes: 151 units vs 141 in April 2025, 7.1% higher.");
    const a = await answerQuestion(kesc0008(), "Q5", phrase);
    expect(a.source).toBe("model_retry");
    expect(phrase.mock.calls[1][1]).toEqual([expect.stringMatching(/8/)]);
    expect(a.problems).toHaveLength(1);
  });

  it("falls back to the draft after two failures", async () => {
    const phrase: Phrase = vi.fn(async () => "Roughly 9% more.");
    const a = await answerQuestion(kesc0008(), "Q5", phrase);
    expect(a.source).toBe("draft");
    expect(a.answer).toBe(a.facts.draft);
    expect(phrase).toHaveBeenCalledTimes(2);
  });

  it("falls back to the draft on a model error without retrying", async () => {
    const phrase: Phrase = vi.fn(async () => {
      throw new Error("OPENAI_API_KEY is not set.");
    });
    const a = await answerQuestion(kesc0008(), "Q2", phrase);
    expect(a.source).toBe("draft");
    expect(a.answer).toMatch(/July 2025/);
    expect(phrase).toHaveBeenCalledTimes(1);
  });
});
