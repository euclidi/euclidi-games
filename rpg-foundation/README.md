# Euclidi RPG Foundation
Reusable top-down RPGJS v5 sandbox; source integration, not yet a playable release. No story is prescribed. RPGJS owns movement, collision, rendering, inventory, combat and save/load; content modules extend its native APIs.
- [Spec](SPEC.md) · [Roadmap](ROADMAP.md) · [Status](STATUS.md)
- Build: `bash rpg-foundation/build.sh /absolute/path/to/staging` from the repository root in a network-enabled environment. The staging directory must not exist. The script uses the official pinned starter and its lockfile, then overlays our source.
- Controls intended: arrow keys, action/confirm, Escape menu, standard gamepad and native mobile joystick. Actual mappings and physical GameSir behavior require browser verification.
- No public launch link until browser and catalog verification. Pipoya starter art is an explicitly temporary engineering fixture; no Drive assets are published.