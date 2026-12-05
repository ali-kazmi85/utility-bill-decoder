# Utility Bill Decoder

Reads Pakistani electricity bills (K-Electric, LESCO, IESCO), extracts the details and answers questions about them. 10P App Challenge 001.

**Live app:** https://utility-bill-decoder-seven.vercel.app

The public deployment has no OpenAI key of its own: the page asks for your OpenAI API key, keeps it in the browser tab only and sends it with your requests (see [record 010 §9](docs/decisions/010-web-app.md)). Running locally with `OPENAI_API_KEY` in `source/.env` skips that step.
