# Earthbound

> Legacy route: the current game is [Udder Descent](../udder-descent/README.md). This path redirects to the renamed game.

A side-view alien lander visits a miniature farm: beam up three cows and touch down gently on the marked strip. This is a reconstructed development build recovered from the in-chat implementation and the original generated sprite sheets after the workspace was pruned.

[Play Earthbound](https://euclidi.github.io/euclidi-games/earthbound/) · [Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status and checks](STATUS.md)

## Controls

Hold left/right to steer; hold thrust to brake the descent; hold beam directly above a cow below 20 feet. On keyboard use A/D or arrow keys, W/Up for thrust and Space for beam. The green strip is the landing zone. The settings tab pauses flight and offers window theme and sound controls. Use the header link to return to the catalog.

## Running

Serve the repository root with any static HTTP server and open `earthbound/`. The game draws raster sprites to a canvas; an optional Three.js r160 texture presentation is loaded from jsDelivr and a canvas fallback works without it. Images are local. Run `node udder-descent/tests/physics.cjs` from the repo root. See STATUS for verified and unverified behavior.


## Canonical storage consolidation (2026-11-29)
This path retains its compatibility redirect and historical records only. The active runtime, assets and tests live in `../udder-descent/`; prior Earthbound source remains in Git history. Do not restore separate runtime copies.
