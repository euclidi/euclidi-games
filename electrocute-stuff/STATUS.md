# Status — V3 development preview

2026-11-27: recovered and audited V2; upgraded in place. Seven specimens retained. Three thermal zones with heat exchange and localized readout, terminal distinction for bulb, positive-probe ground-return rule, contact marks restricted to conducting contacts, capacitor recovery hysteresis, 120 Hz fixed-step simulation, approximate mutual debris collisions, resize preservation, unique discovery tracking, imperial/metric toggle and saved progress code. Existing Canvas 2D visuals and threshold-driven failures remain.

Local Chromium tests using injected HTML: can conducts (3.93 simulated A); bulb heats and opens filament; dry versus wet duck (0.03 vs 3.16 simulated A); release removes current; metric toggle; mobile-width layout has no horizontal overflow; no page errors in these runs. Storage serialization tested with mocked localStorage, not actual hosted storage. Physical mobile touch, all specimen failure paths, full debris collision behavior and actual Pages deployment not verified. Direct network unavailable from local runtime. Native fracture, component-level circuits for every specimen, spatial moisture, multi-object workbench and professional art/audio are outstanding.

## V4 asset-first preview — 2026-11-27
Vendored Matter.js 0.20.0 and four CC0 audio clips; integrated polygon rigid-body debris, material impact audio and electrical audio. Syntax check and isolated engine collision test passed. Full browser regression and deployment verification remain outstanding. V3 remains catalog baseline; V4 is separate at `v4.html`. See [ASSETS.md](ASSETS.md) for provenance, candidates and limitations.


## V5 — asset-first development preview
- Added two vendored CC0 particle textures; existing procedural fallback retained.
- Fixed clearing/reaping Matter bodies, audio retry throttling, input cancellation on blur, and residual scorch marks after total destruction.
- Replaced generalized elliptical contact checks with per-specimen rounded-box/ellipse unions, with distinct bulb terminals and temperature-dependent filament resistance. These are approximations, not physical electrical measurements.
- Executed the actual V5 update code with the exact vendored Matter 0.20.0 engine under a DOM shim. All seven default contacts conducted; wet duck exceeded dry current by >10x; disconnecting probe stopped current; bulb opened its filament; 31 debris bodies remained finite over 360 steps; clearing reduced world to 3 static boundaries. Syntax passed. DOM shim does not validate actual browser layout, touch, image decode, audio playback or visual fidelity. Local runtime network unavailable; GitHub Pages live deployment not verified. V3 remains default; V5 is a separate preview.


## V6 — specimen rack and spatial moisture
- Added a 21-cell moisture field with brush placement, lateral diffusion, evaporation and probe-to-probe path wetness. Water flood/dry remains available. Resistance responds to local path coverage rather than any wet patch. Coarse fictional model; not fluid dynamics.
- Seven independent specimen snapshots retain damage, zones, moisture, probe locations, failure flags and physical fragments across switching and browser storage reload; replace resets only the selected specimen. Simultaneous multi-object experiments still outstanding. Inactive slots are paused.
- Added optional intact/crushed authored can rendering via vendored Three.js r180/glTF. Original artwork retained by default. Adjusted contact footprint for rendered can dimensions, probe tip/cable alignment, moisture visualization, and inspector can outline. Final alignment patch syntax checked; visual fit not verified.
- Actual V6 logic executed under a DOM shim with Matter 0.20.0: seven default contacts conductive; rubber dry/isolated patch/full wet simulated current 0.03162/0.03221/3.15926; disconnection zero; bulb opens; 31 finite fragments; rack switching and mocked storage reload retain destroyed state/fragments; clear leaves three static boundaries; replace restores original HP. Tests performed before final rendering alignment patch. No actual browser raster/audio/touch or hosted storage test. Local DNS unavailable and Pages URL could not be opened by web retrieval. V3 remains default; V6 separate preview.


## V7 — unified live 3D development preview
Replaces V6 isolated sprite pilot with a single live WebGL chamber, all seven specimens, shared lighting, actual 3D probe/cable geometry, grounding clamp, moisture and scorch overlays on mesh surfaces, and physics-driven debris. Six specimens use sourced GLBs (intact and crushed can variants); bulb uses custom functional geometry. Model bounds scaled to fit existing workbench, not real-world scale. Non-bulb contacts use raycast-based screen-space mesh hits; bulb retains explicit terminal checks. Original simulation/rack/tools retained. All-or-nothing legacy canvas fallback if loading/rendering fails; visible renderer status. V7 uses separate rack key with V6 import. 
Validation: inline script and live module body syntax passed; actual Matter.js under DOM shim passed seven fallback contact tests, moisture, filament, fragment count, mocked reload and clearing. Mocked live renderer interface confirms mesh hit/miss routes current correctly. No integrated WebGL browser test, actual asset decode, performance test or visual review completed; runtime DNS/raw download blocked. Final moisture rendering patch syntax checked. Live 3D visual harmony and alignment are therefore not verified. V3 remains stable; V7 separate preview.


## Storage consolidation — 2026-11-29
V4, V5 and V6 intermediate entrypoints now redirect to V7. Their full original source is preserved in Git history. V7 includes the cumulative simulation and rack development; V3 remains the separate stable fallback until integrated V7 browser acceptance. Historical evidence above describes the original versions, not currently hosted copies.


## 2026-12-01 — Bug patrol

Repaired accessible catalog-return metadata on existing navigation anchors. Static target and label checked; browser and deployment verification pending.
