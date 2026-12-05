# Scripts

Local CLI commands, run with `tsx` through the npm scripts in `package.json`. They read `source/.env`.

- `eval.ts` (`npm run eval`): extraction eval on the golden bills. See `evals/README.md`.
- `generate.ts` (`npm run generate`): test bills + CSV templates → `../output/level1.csv` through the verified pipeline (record 004). Extractions are cached in `.cache/generate/` (re-read only when the image, a prompt version or a model changes; `--fresh` forces it) and reused by Level 2. Prints and saves a review of disputes, failing checks and flagged fields. Writes nothing if any bill fails.
