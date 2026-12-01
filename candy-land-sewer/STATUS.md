# Status — 0.6.0

Development preview. The complete 619-line v5 baseline was patched rather than replaced.

Implemented: end-wall drain screens, exact portal cut boundaries, inward-facing signage, corrected pipe collars and mounting supports, glass-profile lantern cage, wall-mounted sluice valve and revised transmission, scalar five-band toon ramp and reduced light intensity, accessible context button, library link, responsive viewport, saved sample/gate/settings state, reset, explicit gamepad calibration, reduced-motion default and CDN fallback.

Verified: JavaScript module syntax after repository readback; navigation test using committed solidFree function and matching zone/obstacle definitions on 0.25 m grid (17,888 connected cells; all seven viewpoints and four sample positions clear/reachable). These are code/logic tests, not a live playtest.

Unverified: actual WebGL initialization and frames, render quality, zero misalignments/primitive appearance, realistic full-body gait (camera approximation), physical DirectInput hardware, browser mobile fit, input events/audio/persistence in browser, actual gear meshing and performance. CDN/Git direct access from local test container failed DNS; external assets were reviewed but not acquired. Catalog uses a text title cover until a genuine screenshot is available. Preview publication does not certify release readiness.


## 2026-12-01 — Bug patrol

Repaired accessible catalog-return metadata on existing navigation anchors. Static target and label checked; browser and deployment verification pending.
