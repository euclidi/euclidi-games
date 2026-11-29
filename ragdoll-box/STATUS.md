# Ragdoll Box — development build 0.7

## v0.6 — interaction-first repair (Buddy-style direction)
- Retains the approved Three.js/Rapier/XPBD architecture and MakeHuman asset, with no ground-up engine replacement yet. Hand mode uses projected hit direction, segment-distance fallback picking, mass-adjusted damped grip springs and bounded release impulses. Only activated grabs disable balance. Pointer cancellation, lost capture, blur and visibility changes clear grips/fields.
- Adds direct push/pull fields, active/passive toggle, normal/low/zero gravity, optional breakable behavior (off by default), pause/resume and reset. Gravity is applied to rigid bodies and droplets. Adds responsive toolbar and catalog return marker. Frame exceptions stop the loop and offer reset; restart scheduling is guarded.
- Verification: full game source parsed with import.meta substituted for syntax-only checking; six source assertions passed at initial interaction commit. Follow-up source parsed after restart corrections. No integrated runtime, touch, visual or performance tests were executed. Public Pages route could not be retrieved; deployment not independently verified. Existing soft-volume/fluid/locomotion limitations remain; perfect functionality is not claimed.
- Asset discovery: connected master catalog and workflow rules inspected; mannequin candidates include Boldquin, Human Character Dummy, Low Poly Mannequin and Manny F1. Existing authored body retained to isolate interaction defects; no new binary imported. Full manifest/archive/asset qualification not completed.
- Next: integrated browser smoke and stress tests (idle/hold/tap/throw/multitouch/recovery/reset/orientation); verify Rapier initialization and gravity setter; resolve remaining defects before declaring the overhaul ready. If the active controller/soft coupling cannot pass stability tests, isolate them and propose a replacement architecture, preserving the current version.


## v0.5 — authored mannequin asset
- Replace procedural isosurface with locally committed CC0 MakeHuman hm08 body mesh: 13,380 vertices, 26,756 triangles, zero nonmanifold edges by edge incidence. Helper geometry excluded; original body topology preserved and facial/central detail smoothed. Fitted to existing 17-part rig using MakeHuman anatomical landmarks, topology-smoothed retarget displacement and four custom skin influences per vertex. Original MakeHuman skin weights are NOT imported. Static mesh preview in catalog is rendered from imported geometry, not gameplay.
- Static checks: finite positions, valid triangle indices, zero degenerate index triangles, valid joint indices and weights, maximum weight-sum error 0.000001. Rest retarget strain regularization reduced edges over 3x original length from 215 to 12 (out of 40,134 edges). Some localized residual distortion remains. Source parses after substituting import.meta for syntax-only testing. Browser motion, anatomical fidelity, and mobile performance have not been verified. Collision proxies and locomotion remain the existing approximations; true full-volume deformation/destruction still incomplete. The imported body is not guaranteed completely featureless yet.
- Asset source: https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj (blob d26635e9326e3cca30778fd7b9c00062b03cce09), CC0. See THIRD_PARTY.md.


## v0.4 — active mannequin and interaction weight
- Spawn in standing pose rather than dropping from above. Active rigid-body position and angular PD servos follow a procedural pose with two-bone leg IK, alternating steps, arm swing, turning, idle/wander periods, and ground-dependent recovery. No position teleporting. Balance releases during grabs, impacts and unsupported falls; locomotion stops when critical lower-body structural connections break.
- Empty chamber tap sets walking destination; direct body tap strikes, hold and drag grabs, quick release throws, multitouch grabs remain supported. No shop, weapons or progression added.
- Total configured mass 75.5 kg (166 lb), approximately 741 N gravity load; grab spring now uses contact-point velocity and a bounded 1200 N force, shared across simultaneous grips. Impact audio adds filtered noise to the original resonant tone.
- Tests: JS syntax, total mass, angle wrapping, three reachable IK target lengths (both links preserve 0.42 m) passed. These are isolated source/math checks, not integrated standing or walking tests.
- Limitation: controller uses ground-gated gravity compensation and pose-assist forces, not physically validated muscle actuation or fully friction-driven locomotion. Walking, standing, getting up and impact feel remain unverified in-browser; current live deployment availability is unverified. The original soft-body, fluid and destruction limitations remain.


## v0.3 — playtest corrections
- Intact skin components initialized as a single connected component; blend weights now operate before any breakage.
- Initial drop reduced; joint torque and soft-contact feedback capped, collider proxies narrowed, damping increased.
- Failure and leakage require recent player interaction and sufficient stress, with 1.5 s startup protection. Ordinary unattended settling cannot activate damage. This deliberate gameplay safeguard is not a material calibration.
- Rendering uses antialiasing and 94% of device pixel ratio, capped at 2.25, instead of fixed 0.76. No added blur filter.
- Portrait and landscape chamber proportions adapt at initialization/reset. Rotation preserves the ongoing simulation and refits the existing chamber until reset. Safe areas and large touch controls are supported.
- Static checks passed: syntax, initial/idle damage guard, active interaction gate, 4 representative viewport fit calculations (98–99% of available stage area). Integrated landing, tearing and actual device quality have not been verified.


## Implemented in source
- Three.js r160.1 orthographic chamber; DPR-aware antialiased framebuffer (0.94 × device DPR, capped at 2.25), directional shadows, finer procedural fused surface, reflective material.
- Rapier 0.17.3 WASM skeleton with 17 rigid segments and approximate angular resistance.
- 17 local octahedral soft volumes, each subdivided into 8 tetrahedra: 119 total nodes, 136 signed-volume constraints, compliant XPBD distance constraints, local skin deformation and limited wall-to-skeleton feedback.
- Finite 480-particle 3D liquid with compact kernel density constraints, 3 solver iterations, approximate XSPH viscosity, wall/floor contacts and moving-body adhesion/release.
- Breakable joints, cross-component skin separation, approximate cut caps and titanium proxies; separate cap visibility per failed joint end.
- Touch/mouse interactions, reset, fullscreen, catalog return.

## Numerical tests
Source syntax passed. In isolated solver tests, signed tetrahedra of both orientations recovered from 60% to 99.77% of rest volume after eight iterations. An isolated distance constraint recovered from 0.17 to 0.1017 with target 0.1. Compact density kernel support and gradient direction passed. These are unit checks using a minimal vector implementation, not full integrated runtime or physical material validation.

## Remaining limitations
The tetrahedra are coarse local proxies, not a continuous anatomical tetrahedral mesh. Coupling is limited and anatomical material properties are uncalibrated. Skin and skeleton are procedural, with approximate joint limits and possible clipping. Material separation occurs at joint boundaries, not arbitrary silicone tearing or titanium fracture/plastic deformation. Liquid density solver is a limited particle approximation; rendered droplets are flattened spheres, not a reconstructed continuous liquid surface. Adhesion is approximate. No true subsurface scattering, motion blur or calibrated acoustics. CDN imports require network access. No separate custom Rust/C++ solver; Rapier itself uses WASM. Mobile performance, stability and subjective visual fidelity remain unverified.

## Deployment
Files committed to main and catalog updated. The Pages route could not be accessed in the available web tool; public availability is not independently confirmed. Browser initialization and real-device playtesting have not been performed.

## Latest owner direction (design record, not implemented)
Interactive Buddy minimalism with a naturally moving anatomical humanoid is now the core acceptance target. Master catalog rechecked: six directional locomotion packages (717.10 MB combined catalog total), five dummy/mannequin entries; candidate list in ROADMAP.md. Shared motion documentation inspected; its existing interpolation and IK components are useful but not a ready-made active-ragdoll controller. No new archive extracted, retargeted or integrated in this design pass. Existing v0.6 source and deployment remain unchanged. Prioritize actual asset qualification, motion/physics handoff and rendered gait/recovery tests next.

## v0.7 — character-first development
- Drive master library and manifest retrieved. Four ZIPs actually acquired: Human Character Dummy (6 archive entries incl. male/female FBX), Human Basic Motions FREE (153 entries, including directional walk/run, turns, idles, falling and model files), Locomotion Pack (13 FBX), Free Essential Animation CC0 (5 FBX). CC0 archive binary animation curves inspected; selected Idle and Run channels sampled, centered and incorporated as secondary pose layers. Existing CC0 MakeHuman body retained. Other archive assets not publicly redistributed; full skeleton/clip retarget and finger articulation remain incomplete.
- Active pose controller now blends movement acceleration, contact-timed stance/swing, distance-linked gait phase, yaw, torso motion layers and foot reach correction. Recovery detects chest orientation and low pelvis, waits for low velocity/ground proximity, chooses front/back crouch transition, and times out rather than endlessly pursuing a failed recovery. No body teleportation. Ground contact is estimated from collider geometry; assisted PD control remains physically approximate. Actual locomotion and recovery quality not verified.
- Tool controls collapsed by default with header toggle; direct interaction preserved. Source syntax checked, motion module 170 numerical assertions passed from committed readback. Project browser smoke script and isolated Actions workflow added, but not observed running successfully yet. Local browser cannot retrieve CDN dependencies (DNS unavailable). Actual touch, gait/foot slip, active recovery, screenshots and Pages version unverified. No claim of a perfect simulation.
