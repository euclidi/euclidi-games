# Ragdoll Box v0.8.5

[Play Ragdoll Box](https://euclidi.github.io/euclidi-games/ragdoll-box/?v=0.8.5)

The owner clarified on 2026-11-29 that the articulated ball-joint doll replaces the earlier mannequin, rather than constituting a separate game. The former v0.1.2 study became the primary release at v0.8.2; v0.8.3 refined gait and recovery; v0.8.4 added a 68 kg mass model and force-limited grip; v0.8.5 adds contact-driven axial inertia, sampled vertex contact and swept sphere tests, with its 66 authored model parts, active/passive behavior, walk targets, drag and release, gravity, pause, reset and recovery. Old study links redirect here. The earlier mannequin source and history are retained, but no longer launched by this route.

Original asset: [Ball Joint Doll Basemesh by ChamberSu1996](https://sketchfab.com/3d-models/ball-joint-doll-basemesh-df21b9e5b2f34283aafb8bacee141496), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Source modified by isolating the standing pose, discarding duplicate outline meshes, splitting bilateral parts, transforming coordinates and scaling to 1.70 m. Actual 66 parts, 158224 triangles. Tap empty chamber to walk; drag, release, limp/active, pause, reset and gravity controls.

The current WebGL2 / position-based solver is not equivalent to the earlier Three.js/Rapier volumetric material simulation. True rigid-body angular inertia, anatomical animation and contact fidelity remain development targets. See [SPEC](SPEC.md), [ROADMAP](ROADMAP.md), [STATUS](STATUS.md), and [underlying physics history](doll/STATUS.md). Browser verification and public deployment are not yet confirmed for v0.8.5.
