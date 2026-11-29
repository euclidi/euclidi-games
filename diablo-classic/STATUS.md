# Status — initial source integration
Upstream source pinned to 4a089b65521bce1a37299d38dc5a149ae4f58257; Emscripten 4.0.23 selected as initial toolchain (compatibility not yet demonstrated).
Drive-first: current 886-entry catalog and hard rules read; no indexed Diablo/DevilutionX/MPQ matches. No unrelated fantasy packs selected: fidelity requires user-owned data. No private paths or assets published.
Local toolchain probe: emcc absent; git ls-remote failed DNS resolution. Build moved to project-specific CI. No local WASM build, gameplay screenshot, full-data test or live release yet.
This revision contains archive validation, local IndexedDB preflight, IDBFS startup and save flush adapter, profile settings, and isolated build/test workflow. CI outcome must be read from the actual run; do not infer success. Synthetic archive tests check format only, not playable data.
No catalog listing until executable build, browser launch and cover evidence. No generated binary currently checked in.
