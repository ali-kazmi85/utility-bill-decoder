# Model comparison scripts (planning session)

Throwaway scripts used during planning to choose models. Results and conclusions are in [decision record 003](../../decisions/003-model-selection.md).
Kept as-is for the trajectory: their prompts are the first AI API prompts used in this project.
They will be superseded by the TypeScript eval command (record 006).

| Script | What it did |
|---|---|
| `01_known_values_kesc_0008.py` | Sent KESC_0008 to 10 models; compared 6 values and 2 history months against the guide's worked example |
| `02_training_bills_agreement.py` | Sent all 5 training bills to 6 models; scored agreement with the majority on 13 fields plus two arithmetic checks |

Run from the repo root with `OPENAI_API_KEY` in the environment, for example:

```sh
set -a && . ./.env && set +a
python3 -I source/docs/trajectory/model-comparison/02_training_bills_agreement.py \
  IESCO_0004.jpg,KESC_0004.png,KESC_0008.png,LESCO_0005.png,LESCO_0006.png \
  gpt-6.2-sol,gpt-6.2-astra
```

Script 01 takes an image path and a comma-separated model list. Script 02 reads bills from `context/train/bills/`.
Note: script 01 crashes when a model returns a number as a string with commas (seen with `gpt-5.4-nano`); that crash was itself a finding.
