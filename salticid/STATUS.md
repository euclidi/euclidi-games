# 0.2.0 — Asset integration / compliant silk
Commit: 58953d7026a501b26e6c0b803d15400214b76824.
Preserved 0.1.0 full gameplay and controls. Added optional browser-side house-fly GLB loading with Three.js GLTFLoader/SkeletonUtils, cloned animation mixers, normalized scale and explicit fallback/credit; transformed leg hip points through actual torso pose, prevented unsupported foot planting and bounded rendered IK reach; compliant tension-only silk with radial damping and bounded extension, 3D tether distance, prey grasp radius and fading struggle, cancelled-pointer leap protection.
Verification: JavaScript module syntax passed; isolated actual solver tests passed for slack, extension bound, radial velocity and z constraint; actual launch/ground function under mock surfaces passed held-leap continuous flight and landing (126 airborne steps). Not a rendered browser playtest.
Limitations: external GLB bytes inaccessible in development runtime (DNS/network unavailable); source lists animated CC BY 4.0 fly but its clip names, orientation, CORS, load success, and appearance are unverified. Existing spider remains procedural; candidate rig not downloaded or inspected. Plane-based terrain contacts and existing approximate gait remain; no integrated Rapier, scanned bark, individual leg dynamics or persistent world save. Prey struggle and silk are approximations. WebGL/mobile/controller/FPS and actual Pages deployment not verified at commit time. No claim of final quality.


## 2026-12-01 — Bug patrol

Repaired accessible catalog-return metadata on the existing navigation anchor. Static target and label checked; browser and deployment verification pending.
