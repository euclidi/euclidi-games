# ECHO — status 2026-11-28

v0.1.0 initial implementation: responsive dark/light terminal, actual browser SpeechRecognition interface, 3-second silence timer, 45-ms reverse deletion, interruptible erase, Web Audio tone, theme preference, catalog return, permission error recovery and page-hide microphone release.

Local Chromium DOM harness passed 12 checks with mocked recognition events and storage, real browser timers and actual game markup/script (logo embedded from existing asset for isolated local render). No observed page errors. Direct local navigation is blocked by the execution environment, so physical microphone service, actual persistent storage, audible output, device compatibility and live Pages route were not independently tested. No recordings or transcript history are saved by the app; browser speech service may process audio remotely. See smoke test for repeatable browser checks.
