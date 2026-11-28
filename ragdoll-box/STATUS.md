# Ragdoll Box — development build 0.2

## Implemented in source
- Three.js r160.1 orthographic chamber; reduced-resolution framebuffer (0.76 scale), directional shadows, finer procedural fused surface, reflective material.
- Rapier 0.17.3 WASM skeleton with 17 rigid segments and approximate angular resistance.
- 17 local octahedral soft volumes, each subdivided into 8 tetrahedra: 119 total nodes, 136 signed-volume constraints, compliant XPBD distance constraints, local skin deformation and limited wall-to-skeleton feedback.
- Finite 480-particle 3D liquid with compact kernel density constraints, 3 solver iterations, approximate XSPH viscosity, wall/floor contacts and moving-body adhesion/release.
- Breakable joints, cross-component skin separation, approximate cut caps and titanium proxies; separate cap visibility per failed joint end.
- Touch/mouse interactions, reset, fullscreen, catalog return.

## Numerical tests
Source syntax passed. In isolated solver tests, signed tetrahedra of both orientations recovered from 60% to 99.77% of rest volume after eight iterations. An isolated distance constraint recovered from 0.17 to 0.1017 with target 0.1. Compact density kernel support and gradient direction passed. These are unit checks using a minimal vector implementation, not full integrated runtime or physical material validation.

## Remaining limitations
The tetrahedra are coarse local proxies, not a continuous anatomical tetrahedral mesh. Coupling is limited and anatomical material properties are uncalibrated. Skin and skeleton are procedural, with approximate joint limits and possible clipping. Material separation occurs at joint boundaries, not arbitrary silicone tearing or titanium fracture/plastic deformation. Liquid density solver is a limited particle approximation; rendered droplets are flattened spheres, not a reconstructed continuous liquid surface. Adhesion is approximate. No true subsurface scattering, motion blur or calibrated acoustics. CDN imports require network access. No separate custom Rust/C++ solver; Rapier itself uses WASM. Mobile performance, stability and subjective visual fidelity remain unverified.

## Deployment
Files committed to main and catalog updated. The Pages route could not be accessed in the available web tool; public availability is not independently confirmed. Browser initialization and real-device playtesting have not been performed.
