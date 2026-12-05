# 010 — Web app: upload, streamed verification, questions

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

M7 wraps the pipeline (records 001, 004, 009) in a web page: upload a bill, see the details, ask questions. It must run locally and on Vercel (request body ≤ 4.5 MB, limited function duration, no shared state between requests), and follow the brand guide (record 007).

## Decisions

1. **Stateless server.** The browser keeps the extracted `Bill`; each question sends it back and the route validates it with the Zod `Bill` schema. No database, no sessions, nothing saved.
2. **One streamed extraction request.** `POST /api/extract` (multipart, `maxDuration = 300`) runs `verifyBill` and streams newline-delimited JSON: progress events (each read finishing, then any targeted re-read with the number of disputed values), then the verified result, or an error. The page shows these as steps with an elapsed-time counter.
   - *Changed in the UI review:* the first version streamed the first read and showed it while verification ran. Measured on the training bills, both reads finish within the same second (they run in parallel), so that view flashed for under a second after ~15–20 s of placeholders. Real progress stages replaced it. Problems found before any model call (missing key, wrong type, oversized or undecodable file) return JSON with an HTTP status.
3. **Browser-side resize.** Images are decoded in the browser (EXIF rotation honoured) and re-encoded as JPEG only when the long side exceeds 3,200 px or the file exceeds 3 MB; uploads must be under 4 MB. 3,200 px keeps more detail than the 2,400 px reads so the zoomed re-read crops stay sharp.
4. **What the page receives** (`lib/web/view.ts`): the bill, its Level 1 object, per-field confidence and plain-language flags (values blanked after an unresolved dispute, or unconfirmed). The two reads' raw values are not sent. A read with fewer than two of bill month, due date, units, current bill and payable amount is rejected as "not a bill".
5. **Questions** (`POST /api/ask`):
   - The 12 standard questions (quick prompts, or typed with the exact wording) use the Level 2 path behind `level2.csv`, so the app and the CSV give the same answers.
   - Other questions go to `ANSWER_MODEL` with the bill JSON and two code-backed tools (`lib/chat/tools.ts`): `standard_question` (facts and draft for Q1–Q12) and `calculate` (sum, average, difference, percent change, percent of, multiply, divide, min, max; rounded to 2 decimals). Prompt: `prompts/chat.md`.
   - The Level 2 guards apply: every number must appear in the bill, the question or a tool result; no identifiers; English only. A failing answer is retried once with the problems listed, then replaced by the standard draft (if exactly one was used) or a plain "couldn't answer reliably" message. At most 6 model turns.
6. **Errors** (`lib/web/errors.ts`) show a title and the next step, never raw API text or paths: missing key (with the `.env` fix, or the visitor's-key wording in §9), unreadable image, not a bill, too large, unsupported type, AI service unavailable.
7. **Page order: answer first** (UI review, 2026-12-05). After upload the header shrinks and the results lead with "Pay PKR X by <date>", the late amount, units and this month's charges; then four common questions; then **how the bill adds up** (`lib/web/breakdown.ts`: charges + taxes = this month's charges, plus arrears and a separately billed fuel adjustment = payable, as one violet bar and a written sum; a gap over PKR 1 is shown as a labelled difference, never hidden); then the itemised charges and taxes, history (columns empty for every month hidden; KE's 3-month amounts explained), registers, and dates and readings collapsed (opened automatically when one is flagged). The bill image opens full size so flagged values can be compared with it. On phones the answer comes before the image and question buttons show the full question.
8. **CSV generation stays a command** (`npm run generate`), noted in the page footer. A button was not added: a full run takes minutes and must not run on Vercel (record 002).
9. **Bring your own key on the public deployment** (M8, 2026-12-05). The Vercel deployment has no `OPENAI_API_KEY`, so a public link can't spend the owner's credits. Options considered: per-IP rate limit in code (best-effort across instances), Vercel Firewall rate rule, spend cap only, or BYOK; the user chose BYOK. `GET /api/status` reports only whether a server key exists. Without one, the page shows a key panel above the upload (upload locked until a key is entered); the key is kept in `sessionStorage` and sent in the `x-openai-key` header on `/api/extract` and `/api/ask`. The server checks its shape (`sk-…`), then runs the pipeline inside `withApiKey` (`AsyncLocalStorage`), so every `getClient()` call in that request uses the visitor's key with no change to the pipeline. The key is never stored, cached across requests or logged. A server key, when set (local runs, `npm run generate`), always wins and the panel is not shown. Errors caused by the visitor's key are worded for them (`lib/web/byok.ts`: rejected key, or no access to a named model) and clear the stored key so the panel asks again. Checked with `next start` and no server key: status, missing/malformed/rejected key errors, a real extraction of LESCO_0006 and both question paths; no key in the server log.

## Consequences

- The app works the same on Vercel and locally; a reload loses the bill (acceptable: nothing personal is kept).
- The guard checks that numbers exist somewhere in the bill or tool results, not that they are used for the right thing; a number copied from the wrong line would pass. The prompt and tool design reduce this, they don't remove it.
- Found while testing: with only `divide`, the model reported a share as "0.15 of your bill" or rounded "about 15%"; adding `percent_of` and asking for tool results to be quoted exactly fixed it (15.17%).
