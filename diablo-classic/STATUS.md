# Status — initial source integration
Upstream source pinned to 4a089b65521bce1a37299d38dc5a149ae4f58257; Emscripten 4.0.23 selected as initial toolchain (compatibility not yet demonstrated).
Drive-first: current 886-entry catalog and hard rules read; no indexed Diablo/DevilutionX/MPQ matches. No unrelated fantasy packs selected: fidelity requires user-owned data. No private paths or assets published.
Local toolchain probe: emcc absent; git ls-remote failed DNS resolution. Build moved to project-specific CI. No local WASM build, gameplay screenshot, full-data test or live release yet.
This revision contains archive validation, local IndexedDB preflight, IDBFS startup and save flush adapter, profile settings, and isolated build/test workflow. CI outcome must be read from the actual run; do not infer success. Synthetic archive tests check format only, not playable data.
No catalog listing until executable build, browser launch and cover evidence. No generated binary currently checked in.

First CI run 46228581778 at bc824944: 6/6 Node tests passed. Browser dependency installation failed because ubuntu-latest resolved to 26.04, unsupported by Playwright 1.51; browser smoke skipped. Fix: explicitly pin Ubuntu 24.04 and Python 3.12, and wait for test HTTP server readiness. WASM job remained in progress at this checkpoint. See https://github.com/euclidi/euclidi-games/actions/runs/46228581778.
