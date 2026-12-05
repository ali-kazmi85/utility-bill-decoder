# Decision records

Short records of the key design decisions for the Utility Bill Decoder (10P App Challenge 001).
Each record covers the context, the options considered, the decision, the evidence behind it and its consequences.

| # | Decision | Status |
|---|----------|--------|
| [001](001-architecture.md) | Pipeline: vision extraction → validation → deterministic calculations → LLM phrasing | Accepted |
| [002](002-tech-stack.md) | Tech stack: Next.js + TypeScript, deployed on Vercel | Accepted |
| [003](003-model-selection.md) | Models: `gpt-6.2-sol` extraction, `gpt-6.2-astra` verification, `gpt-5.4-mini` phrasing | Accepted |
| [004](004-verification.md) | Verification: arithmetic checks, second read on an enhanced image, targeted re-reads, null fallback | Accepted |
| [005](005-net-metered-and-meter-change-bills.md) | Net-metered bills and meter changes: readings, units, registers and history | Accepted |
| [006](006-testing-strategy.md) | Testing: test-first for deterministic code, eval set for extraction, guards on phrasing | Accepted |
| [007](007-branding.md) | Branding: 10Pearls Indigo V2 adapted for web; no Avenir files; logo on the public URL | Accepted |
| [008](008-level1-layout-mapping.md) | Level 1 mapping per bill layout (KE, IESCO/LESCO AMI, older LESCO) | Accepted |
| [009](009-level2-answers.md) | Level 2: question interpretations, computed facts, phrasing guards and draft fallback | Accepted |
| [010](010-web-app.md) | Web app: stateless, streamed first read then verified result, browser resize, free-form questions with code-backed tools | Accepted |
| [011](011-decisions-api-gate.md) | Decisions API (`gpt-6-luna`) as a cheap check to skip the second read: measured with planted errors | Rejected |

Status values: **Accepted**, **Open**, **Rejected**, **Superseded by NNN**.
