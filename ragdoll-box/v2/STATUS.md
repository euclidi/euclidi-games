# Ragdoll Box II — v0.1.0 development checkpoint

## Implemented
- Separate launch path /ragdoll-box/v2/, original v0.5 unchanged.
- Native Quaternius Superhero Male model with unchanged authored topology and 65-bone rig, uniform 1.854 m height target, matte gray material. Eyes/brows hidden by name. Heavyweight morphology is not yet customized.
- Quaternion bind-offset retargeting, clip crossfade and 18-segment Rapier rigid-body articulation fitted to native bone world transforms. 120 kg configured distributed mass, bounded contact-gated balance assistance, walking targets, idle, recovery target, passive knockdown, tap/hold/drag/flick/multitouch. Motion assets for brace/impact/etc are registered but not yet all state-wired. Existing Rapier used provisionally while evaluating Jolt/volumetric options; no claim of final architecture.
- Responsive orthographic chamber and native DPR, reset/fullscreen and catalog return.

## Evidence
- Source syntax checks: game.mjs and motion.mjs passed after stripping ES module import/export statements.
- 21/21 required native rig names and 18/18 physical segment landmark sets found in glTF metadata.
- 10/10 requested clips found in existing manifest text, not decoded/played.
- Computed mass 120.0 kg; catalog return anchor present.
- Asset binary loads, actual retarget pose, motor stability, walking, recovery, browser input, mobile performance and live Pages publication remain unverified.

## Open gaps
No connected silicone material volume, topology fracture, internal titanium rendering, or finite liquid in v2 yet. Current active motion uses torque targets plus bounded contact-gated root assistance, not independently verified ground-driven biomechanics. Colliders are provisional capsules and self-collision is disabled via groups. No validated visual fidelity; no new catalog cover or listing until genuine evidence or owner-approved artwork. Direct development path committed, catalog still points to old release.
