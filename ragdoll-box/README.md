# Ragdoll Box v0.6

[Play development build](https://euclidi.github.io/euclidi-games/ragdoll-box/)

Tap or click to impart a physical impulse. Hold and drag to grab, release while moving to throw. Tap an empty point in the chamber to request walking there. The mannequin also wanders autonomously. Reset with the top control or R. The sandbox toolbar offers Hand, Push, Pull, active/passive behavior, gravity, optional breakability and pause. Breakability defaults off for repeatable toy interaction. Integrated browser verification remains pending.

The 0.5 build replaces the procedural mannequin with an authored MakeHuman body asset, adapted to the existing physics rig. The 0.4 build added active balance, walking, recovery, and mass-aware interaction. The 0.3 build fixed spontaneous damage and intact skin blending, sharpens rendering and adds portrait/landscape layouts. The 0.2 build added local tetrahedral XPBD volume constraints and compact-kernel 3D liquid density constraints. See [SPEC](SPEC.md) and [STATUS](STATUS.md) for the approved target and implementation limits. Public deployment and real-device runtime remain unverified.
