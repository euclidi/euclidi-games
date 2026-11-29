# Status — 2026-11-28 — development 0.9

Source implementation commits: material d3a1bff12c9c3b092df30455f88c8e66efbf003f, worker 8462f9506aae5d091bdf77be417955b7991b4bf9, material test b586c05b56c2de8f9c3e905582ea50de6c4986f2, range 35e52ddfe8ab09949596265d23557bc2bb6a40d3.

Implemented in source: 1,377-node volumetric fictional gel per block, worker fixed steps, surface mesh reconstruction, persistent damage and local recovery, two selectable blocks, placement controls, three inspection modes, first-person movement, virtual pellet/bolt cycling, keyboard/touch/gamepad bindings, replay and one local recording, return anchor. Three.js pinned CDN, optional Rapier kinematic placement. Shared arcade-projectile module reused.

Executed against fetched material source: 8/8 assertions passed (dimensions, deterministic repeat, damage, deformation, accumulation, bounded damage, finite recovery after 1,000 steps, reset). No browser smoke test executed yet; no FPS or visual measurements. Browser assets/CDNs cannot be reached from the local environment; physical model is fictional and uncalibrated.

Outstanding: approved Rust/WASM kernel, full dynamic rigid/soft coupling, suitable rifle art and rig, sampled spatial audio, advanced material optics, replay placement persistence, actual browser testing, real screenshot, catalog registration and Pages verification. Original primitive geometry is a disclosed provisional implementation, not approved art. No fabricated cover or verified Play button.

## Revision 0.2

Range source 0df7bb059ad112c5fc3f8d402a65aa4148e14871 adds seeded original concrete/wood/floor textures, soft internal gel markers, recording and restoration of specimen poses and visibility, recording validation, reset consistency, keyboard focus handling and hidden range touch controls during inspection. Module syntax parsed successfully; 8/8 material assertions rerun successfully on unchanged solver. No browser execution, visual comparison or performance evidence available. Desktop 1280×800 and touch landscape 822×370 smoke tests committed at 16276d00593f9d476479cfc8149bab5328f2511d; isolated browser verification workflow c58e49eb8d139527e0df78269a4bdcae5f77450f added; execution/results unconfirmed. Genuine cover capture recipe d76fd9f5dbb950d8179c563edf74d1d47774e6e4 registered, but no actual screenshot or catalog entry has been published. Local Chromium exists, but network/DNS prevents accessing CDN dependencies and live Pages. No verified Play button. Rust/WASM, dynamic coupling and suitable rifle art remain outstanding; fictional surface-impact solver unchanged.


## Revision 0.3

Rust source for the generic fictional lattice relaxation, optional WASM bridge, worker integration and parity tests were committed (5165890, 931fb4c, b14bf5d, e86e125, 5965aff). UI and QA report the selected backend (2e4cdf0); smoke requires Rust/WASM when configured (3140144). JavaScript reference assertions rerun: 8/8 passed. Range JavaScript syntax parse passed. Rust compiler unavailable locally; compiled kernel, six WASM parity assertions, browser rendering, desktop/mobile smoke and FPS remain unverified. No successful workflow run was returned by the available PR-run query; push-run state is not observable through that query.

Publication workflow c3a1444 builds Rust/WASM, runs reference and parity tests, captures actual desktop/mobile browser frames and, only after verification succeeds, publishes the compiled kernel and a genuine catalog screenshot using targeted script 5eaf289. It rejects stale runtime source. Workflow execution and publication are unconfirmed. Local DNS lookup of Pages failed; external page reader likewise could not access the route or catalog. No verified Play button. Rifle model/animation, dynamic Rapier coupling and advanced visual fidelity remain outstanding. Gel still uses fictional impulses, not a measured penetration solver.


## Revision 0.4 — owner playtest response

0.3 was successfully compiled, browser-tested, registered with actual gameplay cover and deployed at fd38512b57fc9613353e1e9cb44fc51010f61133 (Actions 46160632051 and 46160915993). Owner reported primitive rifle model and unconvincing gel response. Shared asset tree inventory (352 entries) contains WRAD arms and 1911/AK47 art, but no documented bolt-action rifle model. This revision replaces the box-built rifle silhouette with original curved, textured cosmetic geometry, adds a rounded finer gel mesh with trilinear displacement interpolation, optical material revision and continuously sampled 3D damage visualization in place of natural-view dots. Displacement presentation is deliberately exaggerated by a fixed visual factor; the fictional material equations, impact mechanics and WASM kernel are unchanged, not a calibrated penetration model. No rigged hands, externally authored rifle asset, or dynamic rigid/soft coupling yet. JS module syntax parsed; new browser/shader/render verification and deployment are pending. Smoke captures an additional actual rifle screenshot. Publication remains conditional on successful browser checks.


## Revision 0.5 — sandbox feedback

Start empty; each fictional shot requires a deliberate reload action with visible viewmodel motion. Added cosmetic sight geometry and exterior details, firmer visual response and damage-driven residual surface dents. This is a fictional visual dent, not a simulated penetration channel, true cavity, or calibrated real gel. Core relaxation kernel remains unchanged. Inspection controls collapse into optional tools and specimen placement can be dragged directly. Browser smoke now checks loading and shot gating. Source syntax parsed; runtime and visual quality pending. No sourced high-quality rifle or rigged hands yet; no functional internal mechanism.


## Revision 0.6 — viewmodel refinement

Owner requested continued model improvement. Cosmetic sculpt now uses subdivided longitudinal curves, smoothed seams, a reworked stock silhouette, fine surface textures and a nonfunctional muzzle appearance. Added dedicated rifle inspection mode (drag to rotate, wheel to zoom) and integrated the CC0 WRAD arms GLB from the repository with approximate runtime visual posing. The arms are a low-poly asset, and pose quality/contact/clipping have not been visually verified. No internal working weapon mechanism or real-world construction dimensions; model is a fictional visual prop. No gel equations changed. Source module syntax passed; browser QA extended to require the arm asset and capture rifle view. New release/deployment unverified. Revision 0.5 Pages deployment succeeded at 76d9133 (Actions 46162239909); prior owner feedback and records retained.


## Revision 0.7 — authored model replacement

Owner selected the existing Stein Games CC0 AK47 FBX model with single-shot gameplay via semi-automatic mode. Removed custom primitive rifle meshes and fake bolt geometry. Loads shared authored mesh plus albedo and normal map; packed RMAO texture is loaded but not assigned because channel order is unverified. Bounding-box normalization and approximate wrist targets are provisional until actual browser render inspection; no real-world mechanism or weapon behavior is simulated. Semi mode fires one fictional projectile per activation, with a deliberately small five-shot virtual range magazine and reload when empty. Gel physics unchanged. Browser QA requires the actual FBX, nonzero authored mesh count, correct one-shot decrement, empty-magazine lockout and reload. Source syntax passed; new browser results and deployment pending.


## Revision 0.8 — control synchronization and presentation

V0.7 Actions run 46208144762 confirmed compiled WASM, reference/parity tests, actual authored FBX/arm loading and magazine depletion, then failed desktop smoke at immediate Fire disabled assertion after final shot. Publication skipped. V0.8 synchronizes control state in event handlers, verifies empty-state keyboard lockout, centers the authored model with an independent transform, corrects parent-matrix updates for cosmetic arm posing, and uses a separate neutral-lit scene for model inspection. Diagnostic artifacts upload even when smoke fails, including first-person and isolated model frames when reached. Gel solver unchanged; hand contact, model orientation and visual quality remain unverified. Source and smoke syntax parsed. Updated runtime tests and deployment pending.


## Revision 0.9 — owner-reported backwards and untextured model

Owner reported that the authored prop faces the player and looks untextured. Reversed the cosmetic model wrapper relative to v0.8, explicitly assigned albedo/normal maps per mesh, verified decoded albedo contrast and UV availability at runtime, and reduced studio lighting/material glare. The unused packed map is no longer required for loading; its channel convention remains unverified. Source syntax checks passed for runtime and smoke. Browser tests assert texture diagnostics and the orientation transform, but these are not proof of correct visual appearance. Actual screenshots, orientation and surface appearance remain pending verification. No changes to fictional impact, reload, or gel solver.
