# Udder Descent specification

## Approved direction

The user requested an alien pod landing game, first playable in chat, then chose a photographed miniature-diorama look, animated pilot and cows, visible pod tilt and facing changes, and requested the current game be added to Euclidi Games. The original in-chat file was removed during workspace maintenance; this build reconstructs its recorded logic and appearance using the original generated sprite sheets and background. It is a reconstruction, not the recovered original file.

## Gameplay and presentation

Steer left and right, thrust, use a tractor beam, manage fuel, and land within the marked field with vertical speed at most 4 ft/s and lateral speed at most 3 ft/s. Three cows may be collected. Pilot blinking and a wave on success, cow standing/grazing/walking/startled states, pod facing and tilt, and simple sound cues are included. Touch and keyboard inputs, settings and catalog return must remain available.

## Architecture and limitations

A 960×480 raster canvas combines generated miniature artwork with hand-coded simulation and is optionally displayed as a Three.js canvas texture. It is a 2D sprite game; Three.js does not supply independent 3D geometry. An offline canvas fallback is retained. No invented levels, saves or autonomous AI are claimed. Cross-device behavior and subjective play feel remain for owner playtesting.

## Flight fidelity refinement

Preserve the approved miniature artwork and side-view architecture. Use fixed-step flight simulation, smoothed engine/steering response, nonnegative cow lift, visible beam progress, particle effects, soft contact shadows and proximity-responsive cows. Maintain partial-cargo safe landing behavior and independent simultaneous input tracking. New effects are procedural 2D overlays, not new geometry or sprite sheets.
