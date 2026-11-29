# Ragdoll Box — articulated implementation source

This directory contains the model and solver used by the primary [Ragdoll Box v0.8.2](../README.md). The former study URL redirects to the canonical release. Its source history and asset license are retained.

Original asset: [Ball Joint Doll Basemesh by ChamberSu1996](https://sketchfab.com/3d-models/ball-joint-doll-basemesh-df21b9e5b2f34283aafb8bacee141496), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source modified by isolating the standing pose, discarding duplicate outline meshes, splitting bilateral parts, transforming coordinates and scaling to 1.70 m. Actual 66 parts, 158224 triangles. Tap empty chamber to walk; drag, release, limp/active, pause, reset and gravity controls. Current offline-capable constraint-based solver; not the earlier Three.js/Rapier implementation. Read [SPEC](SPEC.md), [ROADMAP](ROADMAP.md), [STATUS](STATUS.md).
