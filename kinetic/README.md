# Kinetic∆
Development branch — internal courtyard playable in the QA environment; no public release yet.

Approved fictional medieval projectile/life sandbox. See SPEC.md, ROADMAP.md, STATUS.md and ASSETS.md. The committed ES module is a renderer-independent mathematical simulation/progression foundation, not a substitute for the approved Babylon.js + Havok game.

Run `npm test` from `kinetic/` for dependency-free domain and motion-weight checks. The Babylon/Havok browser integration requires `npm install`, `python3 qa/prepare-assets.py`, `npm run qa:prepare`, and the Vite QA server; run `npm run qa:browser` and `npm run qa:gameplay` against it. Runtime integration, visual benchmark, package lock, browser tests, catalog registration and deployment remain required.

`npm run build:release` (after asset/WASM preparation) stages an isolated static candidate under `release/kinetic/`; it does not deploy or modify the shared catalog.
