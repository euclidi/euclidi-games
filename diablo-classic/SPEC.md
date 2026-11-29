# Approved compatibility scope
- Original Diablo (not a new campaign), using DevilutionX pinned to 4a089b65521bce1a37299d38dc5a149ae4f58257. Keep original simulation, art, audio, quests and classes. No 3D remake or substitute renderer.
- Full game requires player-provided DIABDAT.MPQ; SPAWN.MPQ optionally supports shareware. Never upload player data or redistribute original game archives. Browser storage is origin-local and may be evicted. No telemetry.
- Classic defaults 640×480, nearest-neighbor canvas, original-style lighting and no town run; enhanced uses 960×540, smoother lighting, retains original assets and mechanics. Engine options remain available. Profile applied only on explicit selection/launch, preserving unrelated INI keys.
- Save files and config via IDBFS with explicit flush, periodic fallback and visibility flush; show failures. Save in engine before flushing. No multiplayer promise; build uses NONET for initial browser compatibility.
- Desktop and mobile responsive launch screen; upstream game input must be tested on real browser/controller. No claimed hardware compatibility without testing.
- Free noncommercial distribution only; retain upstream license/notices and identify modifications. User-owned data separate from build. No cover or catalog listing until permitted genuine screenshot or approved art; verify site size and route.

- Threaded WASM requires cross-origin isolation. Supply COOP/COEP headers using a scoped worker on static Pages; no site-wide interference. Fail visibly if isolation/storage unavailable.
