# Asset intake audit
Repository tree inspected at a755b10d0f41b2603e01924ae73f2d25eb4f8fb5; existence verified, individual archive contents/appearance and compatibility not validated here.

- `assets/resource-library/foundations-3d/fps-and-archery/kaykit/Assets/gltf/`: bow.gltf, bow_withString.gltf, arrow_bow.gltf, crossbow_1handed.gltf, crossbow_2handed.gltf, arrow_crossbow.gltf; adjacent BIN files and textures. Ranger.glb in Characters/gltf; ranged/movement clips in KayKit animation libraries. Preserve upstream license.
- `assets/resource-library/foundations-3d/quaternius/base-characters-standard/`, animation-libraries/v1 and v2: candidate alternate humanoid rig, not assumed compatible with KayKit. Retarget or select one character grammar; check first-person arms separately.
- `assets/resource-library/foundations-3d/kenney-full/packs/`: castle-kit.zip, nature-kit.zip, food-kit.zip, furniture-kit.zip. Extract curated assets using existing extraction tooling; assess proportions and timber architecture gaps.
- `assets/resource-library/foundations-3d/quaternius/ultimate-animated-animals/`: Deer.gltf, Cow.gltf and additional animals; verify animation names/rig per model.
- `assets/resource-library/foundations-materials/polyhaven/` and foundations-audio: candidate materials and audio.

Gaps: coherent medieval timber structures, clothing variants, weapon-specific animation and first-person hand alignment, slings/bolas/throwables/chakrams/boomerangs, alchemical bottles and effects, UI and sound. No generated assets, no borrowed visual approval, no arbitrary primitive placeholders. Actual representative preview and license review pending. Keep license/source records per imported file.

## Internal courtyard
Candidate CC0 castle walls/towers, nature trees/stone, food barrels, KayKit ranger, bow and arrow are referenced by the internal courtyard. The extraction script validates archive checksums before use. Actual assembled visual style and scale must be reviewed from browser captures; these are not approved final art. No new generated assets.

## Quaternius mannequin integration
Use `animation-libraries/v2/Mannequin_F.glb` and non-root-motion `v1/UAL1_Standard.glb` / `v2/UAL2_Standard.glb`. Existing CC0 licenses and source records are retained; no external asset acquisition required. The exact imported skeleton/channel mapping and visual suitability are subject to CI/browser verification. Pistol clips are not treated as archery clips. Bow handling and hand alignment require dedicated work.
