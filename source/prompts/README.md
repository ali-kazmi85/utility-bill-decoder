# Prompts

Versioned prompt files sent to the models (part of the submission trajectory). Never inline prompts in code.
Each file starts with `<!-- version: N -->`. Bump the version when the prompt changes; the version is saved with every extraction and eval result.

- `extract.md`: first read of a bill → strict structured output (`RawExtraction` in `lib/schema.ts`). Layout rules follow records 005 and 008.
- `reread.md`: targeted re-read of fields the two reads disagree on (record 004). The extraction rules are appended to it at call time, so both prompts stay in step.
