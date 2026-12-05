# 002 — Tech stack

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The app must let a user upload a bill, see the extracted details, ask questions, and generate both CSV files for a folder of bills.
Judges must be able to set it up from the README. A public URL is an optional extra.
The code is written with an AI coding assistant, so UI build time is not the main constraint. Model latency, review time and reproducibility are.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| 1. Streamlit (all Python) | One codebase; quickest UI; strong image libraries (Pillow, OpenCV); free hosting on Streamlit Community Cloud | Plain look; limited layout control; average on mobile; whole-script reruns need care |
| **2. Next.js, all TypeScript** | Polished, mobile-friendly UI; one language and one deployment; free Vercel hosting with deploy on push; good OpenAI SDK and schema support | Fewer image-processing tools than Python; Vercel request-size and duration limits to respect |
| 3. Next.js front end + Python (FastAPI) back end | Python libraries plus a polished UI; clean separation | Two languages, two dependency sets, two run commands; most setup for judges; most likely to break near the deadline |

## Decision

**Option 2: Next.js with TypeScript throughout, deployed on Vercel.**

- **Pipeline:** TypeScript modules shared by the API routes and the CLI.
- **CSV generation:** a local Node command (for example `npm run generate -- <bills-dir>`), not a Vercel function, because a full run takes several minutes.
- **Image processing:** `sharp` for resizing, rotation, sharpening, upscaling and crops.
- **Schemas:** Zod schemas, converted to strict JSON Schema for OpenAI structured outputs.
- **CSV writing:** a CSV library, so quoting and doubled quotation marks are handled correctly.

## Consequences

- Uploads are resized in the browser before sending, to stay under Vercel's ~4.5 MB request limit. Challenge bills are at most 1.5 MB, but phone photos are often larger.
- Extraction with verification takes about 20–30 s per bill, so the API route's maximum duration must be configured and checked against current Vercel limits.
- Exact dependency versions are pinned via `package-lock.json`, as the guide requires.
- Hosting on the Hobby plan assumes non-commercial use, which fits a personal challenge entry.
