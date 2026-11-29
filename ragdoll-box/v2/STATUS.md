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

## Existing working mannequin reference (owner screenshot)
Engine Playground's skeletal-animation and motion-blending experiments both load `assets/resource-library/humanoid-reference/animated-mannequin/mannequin.glb` from Euclidi Labs and play its embedded clips directly with Three.js AnimationMixer; blend mode uses a 0.55 s crossfade. Source: https://github.com/euclidi/euclidi-labs/blob/main/engine-playground/three.mjs. Euclidi Games already contains the byte-identical 3,232,224-byte asset at `assets/resource-library/foundations-3d/humanoids/animated-mannequin/mannequin.glb` (Git blob `699a154fdc6a170c4f65dc96fc28990c0256e3a5`, CC0 license alongside it). Owner screenshot confirms the Labs animation example displays an intact posed mannequin. This is a primary candidate and a reference baseline for diagnosing v2's deformation; inspect it unchanged with its native embedded clips before retargeting or physics. Its segmented shell does not itself constitute a continuous silicone volume. Do not treat authored animation playback as verified physical locomotion. No model selection or physics replacement inferred from screenshot alone.
