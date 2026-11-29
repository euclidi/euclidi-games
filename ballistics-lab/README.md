# Ballistics Lab

Development 0.7 — industrial research laboratory and fictional material physics sandbox. No combat or real ammunition calibration.

[Development route](https://euclidi.github.io/euclidi-games/ballistics-lab/) (Pages deployment not verified). WASD or touch pad to move, drag to look, Space/Fire to launch a virtual pellet, R/Load to reload the fictional rifle, I to inspect. Inspect to move, rotate or replace specimens and select visual modes. Replay captures recent material frames; one short recording can be saved locally.

Serve the repository root over HTTP (e.g. python3 -m http.server). Requires WebGL2, ES modules, a module Worker and network access for pinned Three.js and Rapier dependencies. Run node ballistics-lab/test.mjs for material tests.

[Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md)

The game uses an original placeholder rifle and reuses the repository arcade-projectile module. Gel is a fictional lattice, not a validated ballistic material model. No real-world penetration, injury or cartridge predictions.
Browser smoke: install Playwright and Chromium, serve repository root at port 8765, then run `node ballistics-lab/smoke.mjs`. The project-specific GitHub Actions workflow records actual desktop and landscape frames only on success. Check [workflow runs](https://github.com/euclidi/euclidi-games/actions/workflows/ballistics-lab.yml); no successful run is asserted here.

Optional Rust/WASM relaxation build: `rustup target add wasm32-unknown-unknown`, `cargo build --release --target wasm32-unknown-unknown --manifest-path ballistics-lab/wasm/Cargo.toml`, copy the generated `gel_relaxation.wasm` to `ballistics-lab/wasm/gel_relaxation.wasm`, then run `node ballistics-lab/test-wasm.mjs`. The worker identifies the active backend; JS fallback is explicit. CI is configured to compile and test the module and publish only after actual browser capture. Results not yet verified.

0.4: sculpted original cosmetic rifle, rounded interpolated gel surface and continuous damage-volume display. Visual displacement is exaggerated; no real ballistic accuracy is claimed. New browser verification is pending.

0.5: begin empty, reload before each shot, direct drag placement in inspection, optional tool panel, less exaggerated gel motion and persistent cosmetic dents. No calibrated cavity model.

0.6 adds a smoother cosmetic rifle model, CC0 WRAD first-person arms, and a Rifle inspection mode. Drag to rotate; mouse wheel zooms. Arms pose/contact and actual model fidelity remain unverified.

0.7 replaces custom geometry with the authored Stein Games CC0 AK47 cosmetic asset. Fictional semi mode uses one shot per trigger press and a five-shot virtual range magazine. Model orientation/hand contact pending rendered validation.

0.8: synchronized controls, isolated model inspection, diagnostic screenshots even on failed browser checks. No change to fictional material equations.

0.9: reversed cosmetic model orientation in response to owner playtest, explicit texture and UV validation, reduced inspection lighting washout. Render verification pending.
