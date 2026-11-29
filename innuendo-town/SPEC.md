# Approved scope
- Retro top-down, free-roaming urban sandbox with eight businesses and sixteen fictional adult residents.
- Opening hours and time progression; personality-driven double entendres, gossip, composure, rapport and reputation.
- Employment, outfits, home ownership and recovery; versioned local persistence.
- Arcade Physics props and delivery tasks; distinct job rules for sorting, timing, pressure, washing and delivery.
- Keyboard, touch and tap navigation.
- Asset-first: authentic reusable sprite artwork, coherent map, native engine, independently test before release.
 
## World autonomy
Resident simulation persists independently of the active scene; needs, travel, work, trade, relationships and generated town news progress without player input. Shops have stock and revenue, and the player may observe resident state. No uncontrolled offline time progression.

## Visual and sound direction
Cohesive native-pixel urban artwork, adult-proportioned directional sprites, complete and correctly facing vehicles, meaningful scene-specific props, subdued shadows and lighting. Readable game-specific interface and mobile controls; locally bundled licensed audio samples and environmental soundscape, with explicit mute. Preserve the simulation and collision map.

## Release gates
Desktop and mobile browser boot; no runtime errors; asset dimensions and frame selection visually reviewed; all eight entrances and job loops; input recovery; save/reload; performance and screenshot review. Publish to Euclidi Games only after these pass.

### v0.8 presentation refinement
Use compatible new shared-library sprites for generic furnishings, vegetation, floor accents and UI glyphs, normalized to the existing palette. Keep modern street art and collision layout. Live town map reflects simulated residents and open businesses; collapsible register and separate landscape controls preserve playable area.

### v0.9 reconstruction
Retain the exact top-down simulation, Phaser, controls and save schema. Generate local orthographic bitmap scenes and animated sprites from a coherent shared modern source family; no runtime 3D dependency. Recompose the eight business rooms and apartment; keep collision footprints synchronized. Replace dashboard with an optional overlay field guide and context-driven HUD. Capture all eight business interiors and test paid jobs, cardinal movement, three viewport configurations, save restoration and audio decoding. Development deployment is the owner playtest handoff under AGENTS.md; visual quality is not established by smoke tests.

### v0.10 spatial contract
Keep the eight shop locations, road topology, simulation and saves. Streets, parking, furniture, store facades and interior fixtures must align to a shared spatial definition. Render readable signage separately at native display resolution, not as enlarged low-resolution text.
