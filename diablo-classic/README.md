# Diablo Classic — DevilutionX compatibility edition

Prior WebAssembly build succeeded; browser gameplay and release remain unverified. Free noncommercial compatibility port; unaffiliated with Blizzard or diasurgical. Requires player-owned DIABDAT.MPQ or separately obtained shareware SPAWN.MPQ. No original game archives bundled. Requires secure context, route-scoped service worker for threaded WASM and available IndexedDB.

Build: install Emscripten 4.0.23, CMake, Ninja, Python 3 and Git; run `bash diablo-classic/build.sh`. Output is `diablo-classic/dist/` (not checked in). Serve over HTTP, not file://. See [SPEC](SPEC.md), [ROADMAP](ROADMAP.md), [STATUS](STATUS.md), [upstream source](https://github.com/diasurgical/DevilutionX/tree/4a089b65521bce1a37299d38dc5a149ae4f58257) and [license](https://github.com/diasurgical/DevilutionX/blob/4a089b65521bce1a37299d38dc5a149ae4f58257/LICENSE.md).
