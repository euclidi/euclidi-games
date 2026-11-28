# ECHO — v0.3.0

Minimal ephemeral voice-to-text experiment. [Play](https://euclidi.github.io/euclidi-games/echo/). Tap the central prompt, permit microphone access, speak, and pause for three seconds. Text erases from the end, one character at a time, with a quiet electronic sound. The top-right sun/moon toggles the theme; the logo returns to the catalog.

Serve this directory with its parent assets over HTTPS or localhost. No build step, backend, account, or external library. Speech recognition depends on the browser and may send voice to its recognition service. ECHO itself never stores recordings or transcripts; only theme is persisted. Chrome Android is the primary playtest target; unsupported browsers show a clear message. See [Spec](SPEC.md), [Roadmap](ROADMAP.md), and [Status](STATUS.md).

Typing, corrections and erasure are now paced grapheme by grapheme. The bottom language control switches between device-language browser recognition and automatic multilingual Whisper Tiny (on-device inference, first-use model download, experimental slower phrase-based transcription). Changing mode stops the microphone; tap to activate again. Mode and theme persist; no transcripts are stored.

Automatic mode is now default (new preference key); explicit acoustic language-token scoring precedes each short clip's transcription. The bottom indicator shows the latest detected language or uncertainty and switches to device language when tapped. Model download and slower phrase-based inference remain; quick intra-sentence switching is experimental.
