# ECHO — v0.7.0

Minimal English voice-to-text experiment. [Play](https://euclidi.github.io/euclidi-games/echo/). Tap the central prompt, grant microphone access and speak naturally. English (US) continuous interim recognition streams hypotheses into the terminal; changes replace only the mistaken portion rather than replaying the entire phrase. The display catches up in a roughly 96–128 ms animation budget after receiving browser results. Actual speech-to-result latency and accuracy depend on the browser's recognition service. Three seconds of silence trigger reverse erasure with a quiet electronic sound; renewed speech interrupts erasure. The top-right control switches light/dark, and the logo returns to the catalog.

No model download, multilingual detector, extra menu or backend in this release. Serve over HTTPS or localhost. Chrome Android is the primary device target; browsers lacking Web Speech show a compatibility message. ECHO saves only theme preference, never transcripts or audio. Browser recognition may process audio remotely. See [Spec](SPEC.md), [Roadmap](ROADMAP.md), [Status](STATUS.md). Earlier experimental model files are retained in source but not loaded by this version.

## Experimental literal sound option
Tap the small bottom mode switch and enable the microphone. English Gruut phoneme CTC inference runs locally in a worker; it produces approximate sound spelling, not normal orthography, and stretches held sounds from estimated voiced durations. It is opt-in because the pinned q4 model is approximately 90 MB and actual device latency/accuracy remain unverified. No audio upload by literal mode. The earlier 'no model download' statement applies to words mode only. Source: https://huggingface.co/onnx-community/wav2vec2-ljspeech-gruut-ONNX (Apache-2.0).

## Bubbles effect
Tap the effect control at the bottom to switch between Terminal and Bubbles without restarting the microphone. Bubbles grow around live recognized text, detach after a short pause and float upward. They burst automatically or when tapped; letters scatter and fade with a soft pop. Works with Words and experimental Literal recognition. Effect preference persists. No speech is saved.

## Effects collection
Choose a visual effect from the bottom selector without restarting recognition.
- **Terminal:** Type, linger, erase.
- **Bubbles:** Inflate, float, pop.
- **Gravity:** Build a tower of letters, then drop it.
- **Orbit:** Speech becomes rings of satellites.
- **Fireworks:** Charge a phrase, launch and explode.
- **Tide:** Words flow on a rolling wave.
- **Constellation:** Connect letters into a star map.
- **Snow:** Letters drift down and melt.
- **Magnet:** Disturb a field of floating letters.
- **Ribbon:** Weave speech into a winding strand.
- **Bloom:** Grow a spiral of typographic petals.
Touch/click the animated field to disturb letters. Magnet also responds to pointer position. Long phrases in new effects render the latest 240 graphemes. Effect preference persists.
