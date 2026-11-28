# Ragdoll Box — development build 0.1

## Implemented
- Three.js r160.1 orthographic 3D chamber and lowered internal rendering resolution; Rapier 0.17.3 WASM rigid-body skeleton.
- Procedural continuous isosurface, blended bone bindings, 17 rigid segments, directional lighting and contact shadows.
- Six-node compliant 3D deformation cages with boundary feedback; force-dependent leaks, detachable joint constraints, exposed metallic proxies.
- Bounded 3D droplets with neighbor relaxation, gravity, wall and floor contact, approximate pooling.
- Touch/mouse grab, tap impulse, fling, reset, fullscreen, catalog return. Fixed 120 Hz target.
- Minimal procedural impact audio.

## Important limitations
This is a partial implementation of the approved specification, not a complete physically validated simulator. The six-node cages are not tetrahedral volumetric XPBD; there is no true volume constraint or validated silicone constitutive model. The skin uses procedural isosurface extraction and blended bindings rather than an authored anatomical model. Joint limits are approximate angular resistance, not independently calibrated anatomical hinges. Breakage separates joints and removes cross-component skin triangles; cut surfaces and skeletal shapes are approximate, not arbitrary silicone tearing or titanium fracture/plastic deformation. Fluid is a limited particle approximation, not a validated PBF solver, continuous liquid surface or full adhesion/transfer. No real-time subsurface scattering, motion blur or calibrated material acoustics. Dependencies are pinned CDN imports and require network access. Mobile performance and interactive visual quality require real-device verification.

## Verification
Repository writes and source inspection are not browser playtesting. The execution environment cannot resolve the CDN; interactive verification and runtime benchmarks are not claimed.
