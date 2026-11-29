# Kinetic Hands — Stage 1

Development 0.1.0. A minimal grid environment for evaluating the selected original Quaternius female base character. No enemies, missions, obstacle courses or additional gameplay systems.

[Development route](https://euclidi.github.io/euclidi-games/kinetic-hands/) (deployment status in STATUS.md). Controls: WASD, Shift sprint, Alt walk, C crouch, Space jump, right mouse hold aim, left click/F fire, R reload, drag camera, V camera; touch controls and partial gamepad input. Inspector: skeleton, grid, playback, preview, reset, facing correction.

Serve repository root with python3 -m http.server 8000. Three.js 0.170.0 from jsDelivr; original local GLTF/FBX resources. Run node kinetic-hands/test.mjs, node --check kinetic-hands/game.mjs, and the project Playwright workflow. [Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md).

No certified visual alignment yet; first-person mode is view-only (body hidden, no separate arms).