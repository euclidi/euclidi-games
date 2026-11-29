# Ragdoll Box — roadmap

## Current priority: v0.8.5 articulated release
- Verify the canonical route, model rendering, desktop/touch interactions and redirect from the former study URL.
- Verify rendered v0.8.5 grip/throw, sampled mesh contacts and axial inertia. Improve remaining slow front/side recovery, full rotational inertia, continuous mesh collision, gait, and joint alignment. Preserve existing authored doll. Resolve side-fall recovery retries and proxy penetration. Evaluate a physically rigorous articulated rigid-body implementation before a consequential solver change.
- Capture a genuine current gameplay cover; the catalog currently retains the historical cover.

## Historical mannequin roadmap (retained for reference)

# Roadmap

## Interaction-first revision
- First validate repeatable grab/throw, active/passive recovery, push/pull, gravity, pause/reset, touch cancellation and rotation in a real browser. Prioritize stable playful interaction over new simulation complexity. If the existing foundation fails integrated stress tests after repair, preserve the current revision and evaluate a replacement physics/controller architecture for approval. No new asset or rendering stack is implicitly approved.


- Replace local tetrahedral proxies with a connected anatomical volumetric mesh, robust inter-region constraints and bidirectional coupling.
- Calibrate material and joint response and improve anatomical geometry and internal metallic components.
- Implement topology-aware material separation and structural failure beyond joint boundaries.
- Reconstruct continuous liquid surfaces; improve contact, conservation and transfer.
- Verify actual browser boot, touch interactions, frame times, stability, and lighting on mobile and desktop.
- Vendor or bundle pinned dependencies for more reliable loading.

## Character-first priority (owner clarification)
1. Qualify licensed authored humanoid rigs and locomotion clips; inspect actual archive contents, rest transforms, skeleton mappings and foot contacts. Candidates: Human Character Dummy, existing MakeHuman surface, Human Basic Motions FREE, Locomotion Pack, Free Essential Animation CC0, Mixamo locomotion, Humane-Basics, DirectionalMovement (Unreal conversion constraints). Compare with shared motion core and actual assets already integrated elsewhere. Do not claim clip coverage from filenames alone.
2. Implement retargeted animation pose sampling and explicit physics authority, including idle variation, natural gait, turning, bracing, balance loss and orientation-aware recovery; foot IK and root displacement synchronized to contacts. Use shared motion interpolation and rig calibration where compatible.
3. Keep minimal sandbox presentation and direct manipulation; collapse secondary controls. Validate standing, walking, turning, release, falls and recovery with actual rendered gameplay, stress tests and mobile layouts. Record foot slip, joint separation and recovery failures; isolate or replace unstable controller systems before feature expansion.

### v0.7 follow-up
- Qualify a publicly redistributable detailed humanoid skeleton including finger bones and a true walking animation. The current CC0 channels are only secondary layers; slow walking is authored contact gait. Verify actual rendered gait and orientation-specific recoveries, add true foot contact telemetry and stress tests. Keep the minimal default interface.

### v0.8 verification follow-up
- Measure actual stance foot slip, upright time, gait continuity and joint anchor errors in browser; use failed checks to isolate the pose-assist controller and soft coupling. Current retarget is partial sagittal limb data from idle and run, not a full walking or get-up animation; continue qualifying true walk/turn/recovery clips with public redistribution permission. Preserve the optional materials and minimal controls.
