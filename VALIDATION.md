# Validation

Checked on 11 December 2026.

- 7 Node tests passed: share encoding, untrusted input limits, collecting, survival, collision, bounded movement, deterministic win-condition text and final-frame wins.
- Public HTTPS app connected through Pollinations Pay with a 0.02 USD, one-day, Quest-only Nano grant.
- A real API request generated "Mooncatcher: Orbit Harvest". Saved its rules locally and exported a standalone game file (`example-design.json` retains the validated rules).
- Sample gameplay, pause and local save were checked in the browser. Generated code is never executed: the fixed engine consumes validated declarative rules.
- A live test exposed objective text that contradicted the engine's three lives. Rules text now derives from validated engine settings, with a regression test.

Provider availability and pricing can change. Tests do not guarantee future model output quality.
