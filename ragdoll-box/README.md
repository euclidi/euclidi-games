# Ragdoll Box v0.8.1

[Play development build](https://euclidi.github.io/euclidi-games/ragdoll-box/?v=0.8.1)

Tap or click to impart a physical impulse. Hold and drag to grab, release while moving to throw. Tap an empty point in the chamber to request walking there. The mannequin also wanders autonomously. Reset with the top control or R. Open Tools to reveal the optional sandbox toolbar, which offers Hand, Push, Pull, active/passive behavior, gravity, optional breakability and pause. Breakability defaults off for repeatable toy interaction. Integrated browser verification remains pending.

The 0.5 build replaces the procedural mannequin with an authored MakeHuman body asset, adapted to the existing physics rig. The 0.4 build added active balance, walking, recovery, and mass-aware interaction. The 0.3 build fixed spontaneous damage and intact skin blending, sharpens rendering and adds portrait/landscape layouts. The 0.2 build added local tetrahedral XPBD volume constraints and compact-kernel 3D liquid density constraints. See [SPEC](SPEC.md) and [STATUS](STATUS.md) for the approved target and implementation limits. Public deployment and real-device runtime remain unverified.

Version 0.7 integrates sampled CC0 idle and run torso channels as secondary motion layers, contact-timed authored slow gait, acceleration/turn blending and orientation-sensitive recovery targets. The existing MakeHuman surface and Rapier bodies remain. The public build contains no new restricted third-party FBX assets. Run `node --input-type=module -e "import {runTests} from './ragdoll-box/motion.mjs'; console.log(runTests())"` for math tests, or `node ragdoll-box/smoke.mjs` with Playwright and a running local server.

Version 0.8 uses 13 samples of eight sagittal limb directions derived from CC0 Idle/Run FBX hierarchical transforms; retains anatomical segment lengths, locks reachable planted foot targets in world coordinates, and adds foot slip and joint separation telemetry. Running animation is adapted to a slow procedural gait, not a true walking clip. Dedicated browser smoke tests exercise walking and capture stages; see STATUS.md for verification.

Version 0.8.1 adjusts collision restitution, damping, body collider fit and recovery gating. See STATUS.md for verification limits.

## Ball-joint doll study
[Open the separate mechanical doll development study v0.1.2](doll/?v=0.1.2). [Specification](doll/SPEC.md) · [Status](doll/STATUS.md) · [Roadmap](doll/ROADMAP.md). The owner approved evaluating the visibly articulated uploaded asset. This is not a replacement of the primary silicone build or its approved Three.js/Rapier stack.
