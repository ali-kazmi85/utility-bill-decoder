# 010 — Web app: upload, streamed verification, questions

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

M7 wraps the pipeline (records 001, 004, 009) in a web page: upload a bill, see the details, ask questions. It must run locally and on Vercel (request body ≤ 4.5 MB, limited function duration, no shared state between requests), and follow the brand guide (record 007).

## Decisions

1. **Stateless server.** The browser keeps the extracted `Bill`; each question sends it back and the route validates it with the Zod `Bill` schema. No database, no sessions, nothing saved.
2. **One streamed extraction request.** `POST /api/extract` (multipart, `maxDuration = 300`) runs `verifyBill` and streams newline-delimited JSON: the first read as soon as it is ready (`onFirstRead`), then the verified result, or an error. Problems found before any model call (missing key, wrong type, oversized or undecodable file) return JSON with an HTTP status.
3. **Browser-side resize.** Images are decoded in the browser (EXIF rotation honoured) and re-encoded as JPEG only when the long side exceeds 3,200 px or the file exceeds 3 MB; uploads must be under 4 MB. 3,200 px keeps more detail than the 2,400 px reads so the zoomed re-read crops stay sharp.
4. **What the page receives** (`lib/web/view.ts`): the bill, its Level 1 object, per-field confidence and plain-language flags (values blanked after an unresolved dispute, or unconfirmed). The two reads' raw values are not sent. A read with fewer than two of bill month, due date, units, current bill and payable amount is rejected as "not a bill".
5. **Questions** (`POST /api/ask`):
   - The 12 standard questions (quick prompts, or typed with the exact wording) use the Level 2 path behind `level2.csv`, so the app and the CSV give the same answers.
   - Other questions go to `ANSWER_MODEL` with the bill JSON and two code-backed tools (`lib/chat/tools.ts`): `standard_question` (facts and draft for Q1–Q12) and `calculate` (sum, average, difference, percent change, percent of, multiply, divide, min, max; rounded to 2 decimals). Prompt: `prompts/chat.md`.
   - The Level 2 guards apply: every number must appear in the bill, the question or a tool result; no identifiers; English only. A failing answer is retried once with the problems listed, then replaced by the standard draft (if exactly one was used) or a plain "couldn't answer reliably" message. At most 6 model turns.
6. **Errors** (`lib/web/errors.ts`) show a title and the next step, never raw API text or paths: missing key (with the `.env` fix), unreadable image, not a bill, too large, unsupported type, AI service unavailable.
7. **CSV generation stays a command** (`npm run generate`), documented on the page. A button was not added: a full run takes minutes and must not run on Vercel (record 002).

## Consequences

- The app works the same on Vercel and locally; a reload loses the bill (acceptable: nothing personal is kept).
- The guard checks that numbers exist somewhere in the bill or tool results, not that they are used for the right thing; a number copied from the wrong line would pass. The prompt and tool design reduce this, they don't remove it.
- Found while testing: with only `divide`, the model reported a share as "0.15 of your bill" or rounded "about 15%"; adding `percent_of` and asking for tool results to be quoted exactly fixed it (15.17%).
