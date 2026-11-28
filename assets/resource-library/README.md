# Reusable game resources

This library collects reusable, licensed building blocks. Most entries are source assets; they are not wired into a live game. Read each pack's notes before importing it, keep incompatible art styles in separate layers, and preserve the included license and provenance when copying files.

## Browse by need

- [Male and female ragdolls, archery, FPS arms, and arcade projectiles](foundations-3d/fps-and-archery/README.md)
- [3D characters, locomotion/combat animation, weapons, props, environments, and extraction tooling](foundations-3d/README.md)
- [2D characters, platformer art, tiles, and particles](foundations-2d/README.md)
- [Footsteps, impacts, interface, RPG, sci-fi, and music cues](foundations-audio/README.md)
- [Icon and UI source packs](foundations-ui/README.md)
- [Prototype grids and PBR surfaces](foundations-materials/README.md)
- [Mining asset catalog](mining/README.md): mine structures, rail systems and carts, tools, lamps, ores, break states, dust, and processing equipment across low-poly 3D, industrial 3D, and pixel-textured styles.
- [Verified D:\Assets collection imports](acquisition/d-assets-import.json): 886-entry inventory, with licensed copies, exact duplicates, restrictions and unreviewed items distinguished.
- [Godot foot-grounding IK source](tech/godot-foot-ik-grounder-lite/README.md): MIT source subset for Godot 4.4+; upstream demo/tests omitted, so runtime integration is still required.
- `tech/javascript-state-machine/`: browser-ready finite-state-machine library, history and visualization plugins, plus upstream README and MIT license. Upstream commit `2ae84bbbaad13103be43b3e0a24c077002e2301a`: [jakesgordon/javascript-state-machine](https://github.com/jakesgordon/javascript-state-machine). Evaluate maintenance and performance before integration.
- [Acquisition intake](acquisition/README.md): searchable source records, the supplied revision 2 directive, D:\Assets inventory, rights/access decisions, resumable downloads, checksums and archive audits. Unverified or restricted entries remain index-only.

## Use and iteration

Pick one art grammar per project layer. Pixel packs use different resolutions and palettes; the low-poly 3D kits also have distinct proportions. Animation libraries are alternatives, not one shared rig: retargeting, root-motion handling, foot locking, and transition blending must be set up per engine. The source packs remain easy to extract and inspect without adding their contents to a game build.

All asset files and curated copies are inventoried in [SHA256SUMS.txt](SHA256SUMS.txt). See each README and the included upstream license for pack-specific rights and limitations.
