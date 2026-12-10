# TIME SERVED

A top-down RPG about life in a fictional correctional institution. Create a character, receive a sentence in court, meet inmates, eat, work, exercise, trade, and advance toward parole or release.

Playable development build: [Play TIME SERVED](https://euclidi.github.io/euclidi-games/time-served/). The first public revision is f8589e1, verified by run 48446294853. See STATUS.md for remaining issues. Room transfers temporarily reload the persisted local RPGJS session; seamless map transitions are pending. Controls: arrow keys, native mobile joystick, action/interact, Escape menu; physical controller unverified.

Build using `bash time-served/build.sh /absolute/nonexistent/staging` in a network-enabled environment. Unit tests: `node --test time-served/simulation.test.mjs`. Browser smoke is run by the project workflow.

[Spec](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md) · [Assets](ASSETS.md)
