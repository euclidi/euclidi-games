# Weapon source library

This is the entry point for agents and developers who need real reusable weapon geometry instead of assembling every shape from boxes and cylinders. The collection covers modular sci-fi forms and components, detailed real-scale attachments, textured conventional firearms, and the existing archery and stylized blaster kits.

## Pack index

| Source | What's included | License and format | Start here |
| --- | --- | --- | --- |
| Quaternius Sci-Fi Modular Gun Pack | 78 GLBs: 20 assembled designs and 58 separate pieces, including receivers, barrels, grips, handguards, magazines, sights, scopes, and stocks | CC0-1.0; GLB 2.0 | [Pack notes](../quaternius/modular-sci-fi-guns/README.md) · [per-model manifest](../quaternius/modular-sci-fi-guns/asset_manifest.json) |
| vinish.dev Ammo, Scopes and Attachments | 12 detailed models: optics, magazines, suppressor, foregrip, bipod, weapon light, and shell bandolier | CC BY 4.0; GLB 2.0; attribution required | [Credits](../vinish/ammo-scopes-and-attachments/CREDITS.txt) · [per-model manifest](../vinish/ammo-scopes-and-attachments/asset_manifest.json) |
| Stein Games Classic Weapons Pack v1.1 | Eight firearms: 1911, AK47, lever-action, M14, M700 sniper rifle, Mac10, MP5, and Tec9; FBX meshes and original 2048 textures | CC0-1.0; FBX + PNG | [Pack notes](../stein-classic-weapons-source-v1.1/README.md) · [per-file manifest](../stein-classic-weapons-source-v1.1/asset_manifest.json) |
| KayKit Archery | Bow, strung bow, crossbows, arrows, bolts, quiver, Ranger character, and ranged animation clips | CC0-1.0; glTF/GLB | [Archery notes](../fps-and-archery/README.md) · [source records](../fps-and-archery/sources.json) |
| Kenney Blaster Kit | 18 stylized blasters, ammo, magazines, grenades, and attachments | CC0-1.0; GLB | [3D library notes](../README.md) |

The machine-readable pack index is [asset_manifest.json](asset_manifest.json). It records 98 source model forms across the three acquired firearm packs; the Stein 1911 and AK47 meshes were already present in the library, so their duplicate FBX blobs are not copied again. Each source pack has its own provenance, file hashes, and licensing notes; retain those when copying models out of this repository.

## How to reuse the shapes

- Use the Quaternius single-part models as source geometry for selecting, arranging, reshaping, or replacing components. The source pack does not define a universal attachment socket standard, so measure and align parts to the selected body in the target project.
- Use the vinish.dev parts when a higher-detail optic, magazine, muzzle device, grip, bipod, or light is useful. Its page describes real scale and +Y up / +Z forward; rail clamp orientation still needs alignment to the chosen model. Include the required author credit.
- Use the Stein models as more detailed firearm silhouettes and texture references. Their texture channel assignments are engine-specific, and the 1911 / AK47 also have lighter 1024 derivatives in the adjacent folder.
- The packs are intentionally separate style and scale families. Mix them only after checking proportion, axes, material style, and fit. A similar name or category does not imply interchangeable geometry.
- For bow and crossbow starting points with matching character poses and ranged animation references, use the KayKit Archery set. It differs in style and rig from the more realistic Stein and vinish.dev models.

These are source assets, not an assembled or tested weapon builder. Acquisition checks covered source records, file hashes, GLB container headers and declared lengths, and archive contents; no sample weapons were assembled.
