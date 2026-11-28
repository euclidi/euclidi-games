# 2D foundations

Small, self-contained CC0 source archives from Kenney. Each ZIP contains its own license. Extract only the chosen pack; do not combine its sprites with a layer using a different pixel scale, outline rule, or camera projection without first normalizing them.

| Pack | Focus | Source |
|---|---|---|
| `kenney/1-bit-platformer-pack.zip` | 16×16 tiles, characters, and platformer objects | [1-Bit Platformer Pack](https://kenney.nl/assets/1-bit-platformer-pack) |
| `kenney/pixel-platformer.zip` | 18×18 pixel platformer tiles and props | [Pixel Platformer](https://kenney.nl/assets/pixel-platformer) |
| `kenney/new-platformer-pack.zip` | Broad platformer sprites, objects, and characters | [New Platformer Pack](https://kenney.nl/assets/new-platformer-pack) |
| `kenney/roguelike-characters.zip` | Roguelike character sprites and variants | [Roguelike Characters](https://kenney.nl/assets/roguelike-characters) |
| `kenney/particle-pack.zip` | 512×512 particle textures for effects work | [Particle Pack](https://kenney.nl/assets/particle-pack) |

The existing `../kenney-1bit/` sheets are a separate 1-bit UI/world reference; `../kenney-input-prompts-pixel/` and `../kenney-crosshairs/` are optional HUD sources. Keep pixel densities and HUD/world art on explicit style boundaries.

## Additional packs

- [Pixel Frog character strips and playback module](pixel-frog/README.md) for side-view platformers.
- [Kenney Tiny maps](kenney-tiny/sources.json) for consistent 16 px dungeon, town, farm and battle maps.
- [Kenney isometric miniatures](kenney-isometric/sources.json) for four-direction dungeon, library, farm and prototype compositions. Use matching view folders and check tile footprints before composing.
- [Kenney map and arcade sets](kenney-map-arcade/sources.json) for roguelike interiors, world maps, space scenes and top-down action. Check the grid and perspective of each pack.

## Additional licensed art families

- `creatures/1bit-fantasy-creatures/` preserves kcaze's 1-bit fantasy sprites under CC BY 4.0; credit the author and link to the source when using them.
- `illustration/free-fantasy-stock-art/` contains Daniel F. Walthall's CC BY 4.0 stock-art pack with its attribution instructions preserved.
- `weapons/weapons-and-tools/` contains Beast Pixels' CC BY 4.0 sprite pack and its original license notice.
- `../foundations-from-d-assets/2d/` holds further embedded-CC0 source packs for characters, tiles, VFX, icons, UI, chess, cards and effects. Check the [D:\Assets transfer ledger](../acquisition/d-assets-import.json) for each pack's license and provenance.
- `mining/cheese-miner/` contains Raildo GameArt's free Dirt Cave pack under CC0: pickaxe, character actions, stone and crate break states, and a 25+ piece dirt tilemap. The separate Stone Mine upgrade is paid and is not included. See the cross-style [mining catalog](../mining/README.md).
- `mining/opengameart-mineral-icons/` and `mining/opengameart-tool-icons/` preserve 15 CC0 icon archives across multiple authors and pixel/vector styles. `mining/polyyai-crystal-ore-sprites/` has 25 mineral subjects with rotation, palette, and material-map variants; retain its no-resale restriction for unmodified assets.
- `vfx/pvfx-foundry/`, `vfx/bobkingg-dust-debris/`, and `vfx/debris-and-destruction/vinish-dev/` provide separate dust, stone-break, collapse, and rubble effect styles. Read their source records for CC0 versus CC BY 4.0 attribution requirements.

Keep the 1-bit, pixel, illustrated, and vector art families separate unless a project deliberately establishes a shared palette and presentation system.
