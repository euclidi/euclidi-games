# Pocket Drift — development test status

Runtime: [Pocket Drift](pocket-drift.html), revision ef3d165df4c40ce7c061478534c9cc8b60a7de5c.

## Implemented
Existing standalone canvas circuit preserved. Four wheel contact forces, wheel angular speed, friction limits, filtered load transfer, damped suspension compression and chassis pitch/roll/heave. 1320 kg representative RWD car, 5-speed clutch-coupled engine, automatic/manual, rear handbrake, MPH/RPM/shift gate and wheel-load indicators. Existing browser fullscreen and gamepad support retained. Values are illustrative tuning parameters, not a measured real vehicle. Body rendered as a projected top-down shell rather than a 3D rigid-body mesh. Existing procedural visuals retained; no external asset imports or library search performed for this mechanics-only update.

## Verification
Executed actual simulation JS from revision ef3d165 in a V8 harness with mocked DOM/canvas, fixed 240 Hz steps. All 12 assertions passed: acceleration, squat, dive, front load transfer, corner roll, rear handbrake wheel slowdown, fully disengaged clutch, manual shift, invalid shift rejection, automatic shift, finite state, mocked draw call. From rest after 1.5 s throttle: 8.32 mph, +1.50 deg pitch, front/rear mean wheel loads 3017/3457 N. After .35 s braking: 3.30 mph, -3.84 deg pitch, 4195/2280 N. Clutch fully held: 0 mph, 4016 rpm after .8 s. Simulated straight-line 13 s test with surface query overridden to tarmac: 53.19 mph and gear 4. This is not a real browser rendering or physical controller test; no screenshot or performance benchmark captured. Storage guard passed; other CI checks pending at observation. Public route could not be verified by web retrieval. Remains standalone, unlisted controller test, not a catalog entry.

## Controls
RT throttle, LT brake, left stick steer, LB clutch, A/B up/down, X/RB handbrake, Start mode, Y reset. Touch and keyboard fallback. Manual reverse selected below 1 m/s. Physical GameSir mapping and full-screen orientation require owner playtest.
