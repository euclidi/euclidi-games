# Mining and underground asset catalog

Reusable source assets are grouped by medium and publisher so unrelated art styles remain separable. This catalog covers underground construction, tools, lamps, rails and haulage, rock and ore, minerals, dust, rubble, break effects, and mining sounds. It is a resource library; no game was modified.

## 3D mine environments, equipment, and rubble

| Collection | Contents | License and provenance |
|---|---|---|
| [Deepvein Mine Kit](../foundations-3d/mining/deepvein-mine-kit/) | 110 modular low-poly pieces on a 4 m grid: rock, coal, silver, ores and gems; straight, curved, turnout, crossing and slope rails; carts and handcar; shaft, lift, supports, lamps, tools, crystals, cave-in and ore works. Includes standard GLBs, Godot collision GLBs, FBXs, Blender source, textures, moving-part scenes, and a Godot demo. | [Official itch.io page](https://elliottfhotmailfr.itch.io/deepvein-mine-kit), CC0. Listing says v1.2.1; the included README and LICENSE say v1.2.0. Both describe the 110-piece set. |
| [OpenGameArt Free Mine Assets](../foundations-3d/mining/opengameart-free-mine-assets/) | Source Blender projects and textures for 35+ supports, multiple stone levels, stalagmites/stalactites, rails, lamps, minecart, chest, and coins. The preview crystals shown on the page are from a separate source and are not attributed to this download. | [Official OpenGameArt page](https://opengameart.org/node/27105), CC0. Original ZIP and safe extraction retained. |
| [Underground Mine and Shaft Works](../foundations-3d/mining/underground-mine-and-shaft-works/) | 63 metric GLBs for lined drifts, shafts, headframe, rail panels/turnouts, ore carts, locomotive, drilling/scaling equipment, ventilation, pumping, lighting, and blasted working faces with muck piles. | [Official pack page](https://3dassets.dev/packs/underground-mine-and-shaft-works), CC0. Original API snapshot and per-file provenance retained. Publisher reports AI-generated models. |
| [Ore Processing and Haulage Plant](../foundations-3d/mining/ore-processing-and-haulage-plant/) | 56 metric GLBs for grizzlies, crushers, conveyors, dust suppression, mills, separation, stockpiles, tailings, and rail loadout. | [Official pack page](https://3dassets.dev/packs/ore-processing-and-haulage-plant), CC0. Original API snapshot and per-file provenance retained. Publisher reports AI-generated models. |
| [Vinish rubble and debris models](../foundations-3d/mining/vinish-dev-bricks-rubble-and-debris/) | 12 CC BY 4.0 GLBs: brick piles, broken slab, concrete/rebar chunks, debris mound, broken blocks, snapped beams, broken pipe/tiles/column, and a rubble wheelbarrow. They range from 1,424 to 9,364 triangles; the source identifies separate mesh parts suitable for splitting in a 3D tool. | [Official source page](https://vinish.dev/free-3d-models/bricks-rubble-and-debris). Keep the supplied credit line and each model's embedded copyright field. These are break-state meshes, not an active fracture system. |

## 2D tools, minerals, and break effects

| Collection | Contents | License and provenance |
|---|---|---|
| [Cheese Miner — Dirt Cave](../foundations-2d/mining/cheese-miner/) | Pickaxe/miner actions, stone and crate break states, chest opening, and a 25+ piece dirt cave tilemap; includes FBX, PNG, and Godot scenes/resources/animations. | [Official itch.io page](https://raildogameart.itch.io/cheese-miner), CC0. Only the free Dirt Cave file is included; the separate Stone Mine upgrade is paid and excluded. |
| [Crystal and Ore Sprites — 25 Pack](../foundations-2d/mining/polyyai-crystal-ore-sprites/) | 25 mineral/gem subjects, 30 turntable angles each, three sizes, five palette treatments, and albedo/normal/height maps. | [Official itch.io page](https://polyyai.itch.io/crystal-and-ore-sprites-25-pack), CC0. Publisher also says not to resell unmodified copies; the public library is non-sale distribution. Publisher discloses AI-assisted graphics. |
| [OpenGameArt mineral icons](../foundations-2d/mining/opengameart-mineral-icons/) | Five separately sourced icon archives with different authors and raster/vector treatments. | [Official CC0 mineral collection](https://opengameart.org/content/cc0-mineral-icons); each original archive and source notices are retained. |
| [OpenGameArt tool icons](../foundations-2d/mining/opengameart-tool-icons/) | Ten separately sourced tool-icon archives, including multiple pickaxes, picks, shovels, and hammers in alternate styles. | [Official CC0 tool collection](https://opengameart.org/content/cc0-tool-icons); each original archive and source notices are retained. |

## Dust, rubble, and animated VFX

| Collection | Contents | License and provenance |
|---|---|---|
| [PVFX Foundry 1.2.0](../foundations-2d/vfx/pvfx-foundry/) | 253 pixel-art effects in lit and strict styles, with transparent sheets, exact timing/pivots/trim metadata, loops, impacts, rock shatter, earth effects, dust, smoke, and ambient effects. Includes the original archive and full extracted set. | [Official itch.io page](https://nerijs.itch.io/pvfx-foundry), CC0. AI assistance is disclosed for the underlying rendering engine/code. |
| [Dust & Debris Particles](../foundations-2d/vfx/bobkingg-dust-debris/) | 32 transparent pixel-art sprites for footstep dust, landing poofs, rubble chunks, sand gusts, and pebble bursts. | [Official itch.io page](https://bobkingg.itch.io/dust-debris-particles), CC0. |
| [Vinish debris and destruction sheets](../foundations-2d/vfx/debris-and-destruction/vinish-dev/) | Eight 64-frame 8×8 sprite animations at 512, 1024, and 2048 px, with JSON presets: rock debris, collapse dust, brick crumble, dirt clods, falling rubble, wood splinters, metal scrap, and glass. | [Official source page](https://vinish.dev/free-vfx/debris-and-destruction), CC BY 4.0. Credit: `VFX by vinish.dev (https://vinish.dev/free-vfx), CC BY 4.0.` |

## Mining sounds

- [Donnyko Crafting & Mining SFX sampler](../foundations-audio/mining/donnyko-crafting-mining-sfx/) contains 24 CC0 WAV effects: pick-on-stone, rock crack, rubble, crystal strike, drill burst, levers/ratchets, and a machine hum. The original archive includes its license and sound inventory; a separate paid full pack was not acquired.
- [Kenney Impact Sounds](../foundations-audio/kenney/impact-sounds.zip) includes five `impactMining` cues. Check its source record before using or redistributing individual sounds.

## Reusable rock surfaces

- [`ambientCG Rock035` 1K JPG material](../foundations-materials/ambientcg/Rock035_1K-JPG.zip) and [Poly Haven Medieval Blocks 05](../foundations-materials/polyhaven/medieval_blocks_05/) provide CC0 tileable stone surfaces for mines, walls, and blockouts. These are general stone materials, not ore-specific textures.

## Moving parts and physics limits

- Deepvein includes collision-ready Godot GLBs and scenes for moving parts. Its included README notes that some examples move `StaticBody3D` nodes through a parent and recommends `AnimatableBody3D` for physics-heavy use.
- The 3DAssets.dev GLBs are renderable models. Their source pages say colliders, navigation, and gameplay scripts must be supplied by the game. Some models include named pivots or authored animation channels, which do not simulate rigid-body momentum.
- The Vinish rubble source says individual shapes can be split in a 3D tool; the downloaded models remain static GLB geometry.
- These packs do not specify validated mass, inertia, friction, restitution, impulse response, or dynamic fracture settings. Those values and behaviors must be defined and tested in the game runtime. The library provides collision proxies, break-state meshes, animated VFX, and sound choices—not a mining physics simulator.

## Style and source notes

Deepvein, Cheese Miner, and the pixel-art VFX are distinct stylized families. The 3DAssets.dev mine and processing models use a more industrial look; Vinish rubble is a realistic, metre-scale set. Keep these layers separate until a project intentionally normalizes scale, palette, lighting, and camera. Source URLs, licenses, attribution, download hashes, and statuses are indexed in [`acquisition/sources.json`](../acquisition/sources.json); pack-level source records sit beside the assets.

## Sources not mirrored

- CraftPix's free mineral and mine-location icon packs in `D:\Assets` permit game use but prohibit source-file redistribution under the [official freebie license](https://craftpix.net/file-licenses/); they remain index-only. The CC0 OpenGameArt icon packs provide reusable alternatives.
- [Kipperfalcon's free isometric cave tiles](https://kipperfalcon.itch.io/pixel-isometric-cave-tiles) label the art CC0 but separately prohibit repackaging/redistribution, so they were not mirrored.
- The [REEBOO Labs free sample](https://reeboolabs.itch.io/rpg-crafting-gathering-sfx-free-sample) prohibits public redistribution of the raw sample files; it remains excluded.
- The [Free Mining Pack by dglopez](https://dglopez.itch.io/free-mining-pack) permits use inside finished games but forbids redistribution of the raw asset pack; it remains excluded.
- The [Falvey Mineshaft pack](https://falvey.itch.io/mineshaft) requires a paid license; its free demo is non-commercial and does not authorize the requested public mirror.
