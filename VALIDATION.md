# Validation

Checked on 11 December 2026.

- 7 Node tests passed: share encoding, untrusted input limits, collecting, survival, collision, bounded movement, deterministic win-condition text and final-frame wins.
- Public HTTPS app connected through Pollinations Pay with a 0.02 USD, one-day, Quest-only Nano grant.
- A real API request generated "Mooncatcher: Orbit Harvest". Saved its rules locally and exported a standalone game file (`example-design.json` retains the validated rules).
- Sample gameplay, pause and local save were checked in the browser. Generated code is never executed: the fixed engine consumes validated declarative rules.
- A live test exposed objective text that contradicted the engine's three lives. Rules text now derives from validated engine settings, with a regression test.

Provider availability and pricing can change. Tests do not guarantee future model output quality.

## Submission recheck

- The public app and its JavaScript/CSS assets were checked again over HTTPS. All deployed JavaScript/CSS match this repository’s `dist/` files; the HTML contains the same application markup with a hosting-added Cloudflare script appended.
- The live model endpoint returns `id: openai/gpt-5.4-nano`, `paid_only: false`, and `/v1/chat/completions` support; the refreshed response extract is in `model-verification.json`.
- The README badge links to Pollinations; `dist/index.html` loads the official pinned Connect component. The generation handler in `dist/app.js` passes `connect.apiKey` to `chat()`, which posts the model and messages to `gen.pollinations.ai/v1/chat/completions` in `dist/core.js`.
- All seven Node tests pass. The previously recorded real OAuth/generation test and exported game remain the end-to-end evidence; this recheck did not make a new paid generation request.
- Submitted as a regular catalog entry: quest #20021 is closed and its number has been removed from the submission.
