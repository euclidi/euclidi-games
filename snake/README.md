# SNAKE — LCD Organic

Version 0.1.17, experimental compatibility build. [Play](https://euclidi.github.io/euclidi-games/snake/).

Classic grid Snake and continuous organic hunting/survival share a monochrome dot-matrix display. Custom games mix movement, prey, environment and growth. Prey flees, the snake grows, and hunger affects survival. Original indexed pixel masks, procedural body rasterization and synthesized audio; no third-party assets.

Controls: arrows/WASD, on-screen D-pad/joystick/swipe, standard gamepad stick/D-pad, Start/A to start/pause, P/Space/Escape to pause. Settings in menu. Survival save is automatic on intervals, pause and page hide; resume from menu. High scores are local per mode. The chassis automatically switches between desktop and mobile portrait/landscape; the LCD maximizes its available 3:2 rectangle. No sensor access or shell tilt. Settings use five tabs and direct choices within the LCD; SETUP pauses the current game and resumes on close.

Run from repository root with `python3 -m http.server 8000` and visit /snake/. WebGL 2 preferred; software LCD fallback available; no external runtime dependencies. Service worker caches game assets after a successful HTTPS load. This is a compatibility implementation, not the approved PixiJS/TypeScript build.

[Specification](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md)

Classic has a segmented model, faint grid, LCD startup and original chiptune loop. Organic uses habitat ambience, distance/pan-dependent prey cues and dynamic grass displacement. Visual settings use a shared-renderer LCD preview with mode switch; audio settings have individual toggles.

Organic mode now has fading terrain marks, idle prey behavior and natural collision-matched boulders. Settings > Display > Classic art selects 8-, 16-, 32-, 64-bit-inspired or Modern styles. The higher two render procedural volumetric 3D meshes onto the LCD.

Version 0.1.10 adds shared species anatomy and sampled collision clearance, mouth-centered feeding, natural logs/roots, stronger fading marks, and a continuous 32-bit-inspired classic sprite style with differentiated synthesized music.

Regression suite: `node snake/qa-regression.cjs` (dependency-free). Terrain tracks can be toggled in Display settings. Prey can temporarily hide in vegetation, but nearby snakes interrupt concealment.

Version 0.1.12 improves organic jaw and feeding presentation, wrapped prey movement/rendering, shelter expiration, and sampled body contact. The dependency-free regression suite now has 35 assertions.

Version 0.1.13 adds two depth-tested volumetric classic styles with distinct geometry, shading, scenery and sound arrangements. Modern is a first-pass smooth mesh style, not the final fidelity target. Run `node snake/qa-regression.cjs` for the 44-assertion regression suite.

In 0.1.14, choose Classic, Organic or Custom, pick mode-specific options, then press Play. Settings use visible choices and sliders rather than paginated cycling. Organic tail sway is restored; the 16-bit snake uses a continuous shaded pixel ribbon.

Version 0.1.15 uses actual game simulation in setup previews, consistent starting size, distance-driven tail waves, clearer choices and Back cancellation. Regression suite: 53 assertions.

Version 0.1.16 corrects wraparound habitat rendering, grass contact, mark coordinates and saved grass timing. Regression suite: 60 assertions.

Version 0.1.17 harmonizes organic tonal hierarchy and world lighting, unifies prey contours, masks foreground grass and improves LCD typography. Regression suite: 68 assertions.
