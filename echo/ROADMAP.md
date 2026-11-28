# ECHO roadmap

Initial v0.1.0 scope is implemented. Priorities: (1) publish a development route and genuine rendered gameplay cover; (2) owner tests microphone permissions and continuous recognition on Android Chrome, including pauses and resumed speech; (3) check audible deletion tone and latency on physical hardware; (4) fix confirmed defects without expanding scope. Unsupported Web Speech browsers should display a concise compatibility message rather than fake transcription. No new modes or features are authorized. Owner feedback follows development deployment, not a prerequisite.

## v0.2
Owner playtest smoothness, Spanish/English and other languages, first-load download and mobile inference speed; tune VAD and timing from observed behavior. Live browser smoke and actual multilingual model run remain outstanding.

## v0.3
Verify real alternating multilingual audio on physical devices, especially without pauses, compare latency and accuracy; tune boundary/queue limits or evaluate dedicated code-switch-trained recognizer if needed. Synthetic checks do not certify recognition.
