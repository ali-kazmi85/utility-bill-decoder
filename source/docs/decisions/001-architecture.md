# 001 — Pipeline architecture

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The solution must (1) extract a fixed JSON schema from bill images (Level 1) and (2) answer 12 questions per bill in plain English (Level 2).
The Level 2 questions are mostly arithmetic over the bill: averages, comparisons, counts, trends and estimates.
The participant guide states that numbers are checked against the bill and recommends doing calculations in code.

Bills come from three providers (KE, LESCO, IESCO) with different layouts, and are often tilted photos, partly in Urdu, with grey redaction boxes.

## Options considered

| Option | Summary | Pros | Cons |
|---|---|---|---|
| A. Vision LLM end to end | One call extracts; another call answers each question from the JSON | Fastest to build; handles layout variety | LLM does the arithmetic; errors are hard to attribute; risk of invented values |
| **B. Vision extraction → code → LLM phrasing** | LLM reads the bill; code validates and computes every number; LLM only words the answer | Correct numbers; each step can be tested; cheap phrasing model | More code; per-question logic for the 12 known questions |
| C. OCR + per-provider parsers | Tesseract/PaddleOCR plus rule-based parsers; LLM fills gaps | Deterministic; cheap to run | Fragile on tilted and Urdu scans; overfits 5 training bills; most work |

## Decision

**Option B.**

1. **Extract:** a vision model returns strictly typed JSON (strict structured outputs). The JSON holds the Level 1 fields plus extra internal fields needed for Level 2: 12-month history (units, billed amount, payment), meter registers, the FPA month and a net-metering indicator.
2. **Validate:** arithmetic checks and a second read flag doubtful fields (see [004](004-verification.md)).
3. **Compute:** plain TypeScript functions compute every number the 12 questions need. Each returns structured facts, not prose.
4. **Phrase:** a small model turns those facts into a plain-English answer. It is told not to introduce numbers that are not in the facts.
5. **Free-form questions in the UI:** the model gets the extracted JSON plus code-backed tools (function calling), so arithmetic still runs in code.

The same functions back both the CSV generation command and the web app.

## Consequences

- Numbers in answers come from code, so they are correct whenever the extraction is.
- Extraction errors and answer errors can be told apart and tested separately.
- The internal schema is wider than the Level 1 schema. A projection step produces the exact Level 1 JSON for `level1.csv`.
- Unexpected free-form questions depend on the tool set; questions the tools cannot cover are answered with an explicit statement of what the bill does not show.
- The model copies every printed value as **text** (`"Rs. 3,430"`, `"38209CR"`, `"21st Apr 2026"`); code converts it (`lib/normalise.ts`). This keeps the model from converting or recalculating, makes the conversion testable, and turns anything ambiguous into `null`. Schemas: `lib/schema.ts` (raw model output → normalised `Bill` → `Level1`).
