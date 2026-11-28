# Ragdoll Box II — engineering inception

The v0.5 release remains unchanged. V2 is a separate replacement under development, not yet a launchable release.

## Verified source evidence
- Existing Superhero Male glTF metadata inspected: 65 skin joints, all 21 required articulation landmarks present, three meshes (body, eyes, eyebrows), external 720076-byte buffer declared.
- Existing UAL1 and UAL2 clip manifests inspected. Idle, walk, alternate walk, jog, crouch, brace, chest/head hit, knockback and recovery named in manifests. Animation binaries not loaded in this run; rig compatibility and motion quality remain unverified.
- Asset paths and clip assignments stored in assets.json. No new acquisition needed for initial retarget trial.

## Next engineering priorities
Implement actual retarget and clip crossfade, fit physical bodies to native bone transforms, verify standing/walking and contact-driven transitions, then integrate connected volumetric silicone and finite magenta fluid. Evaluate Jolt and existing soft-body libraries before selecting the final coupled implementation. Preserve v0.5 until a replacement launchable build is ready. Do not mistake a preview or numerical check for integrated gameplay. Follow root AGENTS.md and mandatory documentation, smoke tests, cover and catalog rules before publishing.
