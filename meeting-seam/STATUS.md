# Development 0.2 status

Wall fixtures now render before the foreground miners, with illumination in a separate pass. Replaced the original tiny sprite masks with original layered pixel-cluster artwork for distinct heads, clothing, boots, arms, hand tools, a minecart and a wheelbarrow, wall fixtures, supports and debris. The new art is an interim hand-authored bitmap set, not the finished high-resolution art direction; rails and geological textures are still procedurally drawn. Limb animation uses sprite-part rotation and distance-driven gait, not validated foot-contact or motion capture. Core simulation unchanged. Earlier 600-second model test passed. Visual quality, browser performance, and deployment of this revision are not yet verified. No third-party assets were incorporated and no cover art was changed.


## Development 0.3 — rendering revision
- Actor alpha masks participate in light ray intersections; foreground actors are composited separately from wall lights.
- Updated helmet, workwear, boots, torch and track bitmap clusters; material wear and rock strata shading revised.
- Core unchanged. Syntax checked and a deterministic 180-second core run completed (2,439 excavated cells, 224 credits, six supports). Browser visual verification and deployed Pages verification are still pending.

## 0.4 preview — offline 3D-to-pixel-art pipeline
Nine model sources and a SpriteKiln baking workflow are committed. The runtime loads full-frame 128-pixel atlases, aligns actors using ground pivots and headlamp sockets, and renders at twice the previous backing resolution. Missing assets use a visible labeled legacy fallback. The core excavation simulation is unchanged. The model specifications, generated atlases, workflow execution, browser visuals and Pages deployment have not yet been verified; do not call the new art complete or approved.

## 0.5 — motion, rubble, lighting and track revision
- Shortened the coat to a fitted hip hem and authored a denser walk and pick sequence in the existing SpriteKiln sources; atlas rebuild required. This is an authored revision, not a physically simulated cloth solver or verified hand/tool contact rig.
- Scheduled the excavation event during the swing, not at the reset to idle; aligned motion timing and headlamp aim to job and target. 
- Introduced material-specific, gravity-settled chips and deterministic size-varied, supported piles. Pile contact is approximate rather than a full rigid-body solver.
- Arthur's rail cart advances on occupied track only, waits for rail installation, changes operator side for return trips, and no longer teleports to base. Elias's wheelbarrow is intentionally off-rail. Wheels are drawn against the track surface.
- Composited both workers and props into the occluded mine light pass; stronger darkness, narrower direction-aware lamps. 
- Added deterministic three-seed cart/progression checks and repaired stale browser smoke layer assertion. Shared resource-library animation and material catalogs reviewed; their GLB rigs require retargeting to this distinct pixel-baking pipeline and were not blindly imported. Tests, rebake, Pages publication and visual playtest are not verified at time of source commit.

## 0.5.1 — baked model orientation correction
Inspected the published 0.5 atlas images: the cart and rail were rendered end-on, and Arthur's wrist-relative pick never reached an overhead pose. Rotated the cart and rail models into the side-view plane, preserved the cart sprite aspect ratio instead of forcing a fixed height, authored an overhead pick windup with a world-oriented wrist tool bone, and added a pick-tip socket for future contact measurement. Cache-busted the atlas loads. 0.5 simulation tests and asset bake passed; 0.5.1 geometry and motion need a fresh bake and visual assessment. No new cloth solver or exact pick-tip IK is claimed.

## 0.6 — weighted overhead swing
- Authored six full-body pose states per swing, blended at rig-channel level with cosine easing, with high/mid/low contact variants. 36 frames per variant at 40 ms; slower anticipation, compressed impact acceleration, recoil and recovery. No image-opacity crossfade.
- Increased initial tunnel height from 68 to 104 world pixels and added autonomous roof/face trimming for swing clearance. The core selects a stance using the measured atlas pick-tip socket and only strikes near solid rock. A short trim action handles unreachable extremities. New atlas data requires a successful rebake; fallback profile is approximate.
- Impact event drives weight-scaled sound, independent of excavation count. Browser and subjective motion quality remain to be verified.

## 0.6.1 — shaft-constrained grip and sampled contact
Inspected the actual 0.6 atlas and its three 36-frame pick-tip tracks. The nominal 61% frame had widely different heights (approx. 24, 47 and 7 world pixels above floor); a single timing could not fit an irregular face. Runtime now selects a downswing sample by target height and uses its measured x/y for stance, collision and strike time. Preflight checks the measured overhead path. Arthur's support arm is IK-targeted to a shaft socket, with an independently authored primary arm to avoid a cyclic dependency; grip and wrist sockets enable numerical bake QA. The visual result of the new IK requires a fresh atlas. Existing player controls and excavation economy preserved.

## 0.6.2 — localized impact weight
Added a 64 ms contact-pose hold, smoothly catching up to the baked recovery over 140 ms without extending the simulation cycle. Strike audio gain is modulated by measured incoming pick velocity; a short material-coloured dust burst is localized to the collision point and composited into mine lighting. No global camera shake. Measured 0.6 socket trajectories used for regression; new 0.6.1 grip atlas is a separate pending bake. Browser visual confirmation of impact hold is pending.

## 0.7 — persistent granular debris
Removed render-time pile reconstruction. Fragments now originate at excavation cells, retain identity/mass/rotation, settle with gravity, floor and terrain contacts, global broadphase particle separation, rolling and damping. Loading and manual clearing remove physical fragment mass. 36 pre-rasterized silhouettes preserve bitmap style. Circular contact envelopes approximate angular rocks; this is not a full convex rigid-body solver. Elias's runtime now supports height-specific 0.84 s drill cycles and measured drill-tip reach; new baked clips are being authored separately.

Elias's new 30-frame high/mid/low drill cycles use blended anticipation, bracing, feed, localized vibration, withdrawal and recovery; the support wrist follows a grip socket. Work motion increased to 20 frames. The rebuilt atlas is pending; no rendered quality claim until inspected.

## 0.8 — UI, animation stability, acoustics
Responsive excavation workspace, single-worker default on mobile, crew meters, ledger and contextual controls. Cached nonempty frame crops and fallback to adjacent valid frames; character exposure no longer fluctuates with the self-shadow mask. Stable idle facing. Spatial Web Audio mixer: material impact, drill motor/pressure, footsteps, rails/cart, timber, rockfall, load, drips, reflections. Procedural fallback is intentionally labeled; source-sample acquisition and subjective sound approval still pending. Drive asset catalog and audio category reviewed; repository CC0 audio packs identified. Browser QA required.

0.8 audio acquisition: inspected the master Drive audio catalog (footstep and crafting/gathering packs) and selected exact named mining, footstep, metal, wood, and RPG click recordings from the repository's licensed Kenney CC0 archives. Extraction/publishing workflow added with source license retention. Procedural motor, drip, acoustic impulse and unrecorded effects remain generated. Audio QA now exercises activation, mixer and decoded-frame integrity on desktop/mobile; no subjective listening approval claimed.


## 2026-12-01 — Bug patrol

Repaired accessible catalog-return metadata on the existing navigation anchor. Static target and label checked; browser and deployment verification pending.
