# Articulated implementation roadmap history

Now part of Ragdoll Box v0.8.2; see [current roadmap](../ROADMAP.md).

# Roadmap

1. Isolate symmetrical standing source pose and attach every actual part to rigid links. Verify complete mapping and license.
2. Inspect browser evidence for idle, walking, finger articulation, drag, fall and recovery; correct interpenetration and foot contacts. Validate desktop and emulated mobile, then physical device handoff.
3. Evaluate port to the approved production Three.js/Rapier architecture, including native collider fitting, angular inertia, twist limits, motor-driven authored animation retargeting, and full self-collision. Obtain approval before replacing the production architecture. Retain material scope separately until resolved.

4. v0.1.2 follow-up: inspect rendered contacts and recovery from randomized impacts; reduce 13-second side retry; validate feet/palms support and mass/inertia, replace point approximation with true articulated motor/rigid-body dynamics if approved. Eliminate residual shell/finger clipping through actual collider fitting and angular limits. Preserve native meshes and controls.
