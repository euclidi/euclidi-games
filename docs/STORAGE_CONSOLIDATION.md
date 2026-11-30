# Storage consolidation — 2026-11-29

Base commit: 73f5124506b7001891742d3185d6f830d9e4cb97.

- Removed 8 byte-identical texture copies (19977050 logical bytes). Repointed 19 image URIs across 10 glTF models; unchanged binary buffer and image content verified by original Git blob IDs. Updated source record and SHA256 inventory.
- Removed 12 obsolete Earthbound runtime/assets/test files (181241 logical bytes). All eight sprites match Udder Descent blob IDs; old route and documentation retained. No runtime changes to Udder Descent.
- Historical Git objects remain recoverable; these are working-tree savings, not claimed compressed Git quota savings.
- Keep stable Electrocute V3 and distinct V7 preview, Backyard Alpha, archived Dummy, Ragdoll variants and upstream archives until their specific regression coverage and dependency requirements are verified.
