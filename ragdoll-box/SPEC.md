# Ragdoll Box — current release specification (v0.8.5)

Owner clarification, 2026-11-29: the articulated ball-joint doll is the replacement primary character and sandbox, not an independent experiment. Preserve its native geometry, minimalist chamber and direct controls. The existing ball-joint implementation is promoted without changing its physics code. Any future production solver migration must preserve the approved articulated appearance and interaction, and be evaluated separately. Earlier silicone/fluid features are not present in this release; their original scope is preserved below for historical reference, not represented as implemented.

## Previous specification and decisions

# Ragdoll Box
One dark rectangular chamber, one seamless synthetic gray silicone humanoid, fixed orthographic side view with a genuinely 3D world. Reflective titanium internal skeleton, bright magenta finite liquid. Direct tap, grab, drag, fling and multitouch. Reset and fullscreen only. Slightly low-resolution softly reconstructed footage aesthetic, directional shadows, no overlays, no weapons or progression.

Approved target: Three.js/WebGL2, Rapier WASM, volumetric XPBD silicone, coupled position-based fluid simulation, destructible topology, material audio, mobile/desktop responsive presentation. See STATUS.md for deviations and implementation limits.

## v0.6 owner-directed interaction overhaul
Reference feel: Kick the Buddy / Interactive Buddy. Preserve the existing chamber and synthetic character; make direct manipulation immediately responsive and repeatable. Add non-weapon push/pull interaction, optional passive behavior, gravity controls, pause and optional breakability. The original no-weapons/no-progression restriction remains until explicitly expanded. Ground-up architectural replacement is conditional on failed stability validation, not assumed.

## Owner clarification — autonomous anatomical character
Interactive Buddy is the interaction and presentation reference, not the body design. Maintain one uncluttered chamber, an anatomically proportioned seamless humanoid with articulated extremities, natural standing and spontaneous locomotion. Use actual licensed skeletal locomotion clips from the master library where compatible; blend idle, walk starts/stops, turns, direction changes, reactive steps and recovery, with foot contact IK and physics-aware pose targets. Avoid a limp default, floating, cyclic limb swings detached from travel, foot sliding, or snapping between animated and physical states. Physics controls the body during grabs, impacts and falls; recover from measured body orientation, contact and velocity with appropriate prone/supine transitions. Keep tool controls unobtrusive; advanced settings optional and collapsed. Preserve existing material systems as optional, secondary to responsive intact character behavior. Maintain approved Three.js/Rapier stack unless stability evidence warrants an explicitly approved replacement.

## v0.8.5 contact and weight refinement
Preserve the 66 authored parts, canonical route and existing interactions. The 68 kg point-mass model now uses limited axial inertia on major links, offset grip forces and swept sphere contacts plus sampled authored surface wall contacts. This is not a full six-degree-of-freedom rigid-body solver or continuous mesh collision certification. Validate rapid throws, ground settlement, supported recovery and actual mouse/touch input.
