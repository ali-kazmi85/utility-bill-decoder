# Evals

Extraction is measured against expected values (golden files), never against the scored test bills (record 006).

## Golden files

- `golden/*.json`: the 5 training bills.
- `../../context/research/golden/*.json`: the 3 net-metered research samples. They're kept out of git with the images, because one sample shows unredacted personal data.

Format (`lib/eval.ts` → `Golden`):

```json
{
  "bill_id": "KESC_0008",
  "image": "context/train/bills/KESC_0008.png",
  "notes": ["why hard fields have the values they have"],
  "level1": { "...": "Level 1 fields; only the keys present are scored" },
  "extra": { "net_metered": false, "fpa_month": "2026-02", "history": [{ "month": "2025-07", "units": 239 }] }
}
```

Values were drafted from the images by the coding assistant following records 005 and 008, then checked against the bills' own arithmetic. Cells that can't be read with certainty are left out rather than guessed.

## Running

```bash
npm run eval                                  # all golden bills
npm run eval -- --bills KESC_0008,LESCO_0006  # a subset
npm run eval -- --model gpt-6.2-astra --detail original
npm run eval -- --rescore .cache/eval/<run>   # re-score saved extractions after a golden-file fix
npm run eval -- --verify                      # full pipeline (record 004): first read → second read → reconcile
npm run eval -- --verify --degrade mild       # same on degraded copies of the images (mild | harsh)
```

With `--verify`, each bill shows the first-read score next to the verified score, and the run lists every disputed field with both reads, how it was resolved and whether the result matches the golden value (✓/✗, `?` when the golden file doesn't score it).

Each run prints per-bill scores, per-field accuracy and every mismatch, then saves a summary to `results/<run>.json`. Raw extractions go to `.cache/eval/<run>/` (git-ignored).

Notable results are recorded in [003](../docs/decisions/003-model-selection.md).
