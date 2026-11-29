# Innuendo Town
A standalone top-down urban comedy sandbox for adult fictional characters. Development playtest build 0.10.
 
Run from an HTTP server, not file://. The game uses Phaser 3.90 with native Arcade Physics, a vendored original 432×288 Kenney RPG Urban atlas, and separate simulation content. Controls: WASD/arrows, Shift, E; touch D-pad, ACT, and destination selection.

## Credits
- Kenney, [RPG Urban Pack](https://kenney.nl/assets/rpg-urban-pack), CC0 1.0. Atlas recovered from [openClawWorld](https://github.com/Two-Weeks-Team/openClawWorld/blob/main/packages/client/public/assets/kenney/urban/urban_tilemap.png), blob 66bf1156a23e2436473f96cf2240c301e4309faf. Original bitmap is stored as a data URI in assets/urban-atlas.js.
- Phaser 3.90.0, MIT, [upstream](https://github.com/phaserjs/phaser). Phaser 3.90 is bundled locally.
 
[Play Innuendo Town](https://euclidi.github.io/euclidi-games/innuendo-town/) · [Game catalog](https://euclidi.github.io/euclidi-games/).

## Project records
[Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md) · [Original implementation PR](https://github.com/euclidi/euclidi-games/pull/7). Playtest release; visual defects and incomplete scope are documented in STATUS.md.

Sprite correction: source atlas columns verified at enlarged scale (left/front/back/right). Traffic uses named complete vehicle regions rather than adjacent cells. See STATUS.md for regression evidence.

The town now has a persistent resident simulation. Residents pursue needs, commute, work, shop and converse independently of the player. The PEOPLE and TOWN registers show live activity and stock. Time advances while the game is active, including interiors; closing the game saves the town rather than simulating elapsed real-world time.

## Presentation
Native bitmap backgrounds, detailed storefronts and distinct interiors, 20×28 adult-character animation frames, 38×18 traffic sprites, contact shadows and dithered night lighting. The original Kenney urban atlas remains a locally bundled source for vegetation. New bitmap artwork is generated deterministically in `presentation.js`. Audio is sample-based; see [audio credits](assets/audio/CREDITS.md). The v0.6 autonomy build passed [browser QA](https://github.com/euclidi/euclidi-games/actions/runs/46091692069) and its seven-day simulation regression.

## Resource shipment integration
The original [Roguelike RPG Pack](https://kenney.nl/assets/roguelike-rpg-pack) and [UI Pack – Pixel Adventure](https://kenney.nl/assets/ui-pack-pixel-adventure) sheets were extracted from the shared library. Selected complete native pixels are used for storefront vegetation, furniture, rug borders and mobile control glyphs. See [asset decisions](assets/shipment/CREDITS.md). Modern street and adult actor art from the verified 0.7 revision is retained; the town map and new compact register can be toggled with M or the header button.

## v0.9 presentation reconstruction
The game now consumes local PNGs baked at native resolution from the shared Kenney commercial city, furniture, car and animated mini-character GLB library. Build-time Three.js is used only as an orthographic asset renderer; Phaser remains the shipped game engine. Four source archives are SHA-256/CRC verified by qa/prepare-art.py. Character frames sample actual idle/walk animation clips. The bake manifest records model and clip names. See [asset provenance](assets/reconstruction/CREDITS.md). The game-first viewport and optional field guide replace the permanently visible dashboard. All resident, economic, relationship, employment and save systems remain in place.

## v0.10 spatial alignment
Native browser text overlays replace baked store lettering and low-resolution world labels. Shared street and room plans drive rendered placement, static collisions, resident pathfinding and signage. Existing positions, business IDs, jobs, save schema and underlying asset families are retained.
