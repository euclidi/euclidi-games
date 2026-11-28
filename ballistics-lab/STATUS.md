# Status — 2026-11-28 — development 0.1

Source implementation commits: material d3a1bff12c9c3b092df30455f88c8e66efbf003f, worker 8462f9506aae5d091bdf77be417955b7991b4bf9, material test b586c05b56c2de8f9c3e905582ea50de6c4986f2, range 35e52ddfe8ab09949596265d23557bc2bb6a40d3.

Implemented in source: 1,377-node volumetric fictional gel per block, worker fixed steps, surface mesh reconstruction, persistent damage and local recovery, two selectable blocks, placement controls, three inspection modes, first-person movement, virtual pellet/bolt cycling, keyboard/touch/gamepad bindings, replay and one local recording, return anchor. Three.js pinned CDN, optional Rapier kinematic placement. Shared arcade-projectile module reused.

Executed against fetched material source: 8/8 assertions passed (dimensions, deterministic repeat, damage, deformation, accumulation, bounded damage, finite recovery after 1,000 steps, reset). No browser smoke test executed yet; no FPS or visual measurements. Browser assets/CDNs cannot be reached from the local environment; physical model is fictional and uncalibrated.

Outstanding: approved Rust/WASM kernel, full dynamic rigid/soft coupling, suitable rifle art and rig, sampled spatial audio, advanced material optics, replay placement persistence, actual browser testing, real screenshot, catalog registration and Pages verification. Original primitive geometry is a disclosed provisional implementation, not approved art. No fabricated cover or verified Play button.