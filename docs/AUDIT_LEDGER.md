# Games audit ledger

## 2026-12-01 — source checkpoint

Catalog source blob: `b217f71864415d3043651e1ef5cd8fc951e70350`. 30 cards inspected; 10 lack image-backed covers. Source inspection only; no browser or deployment verification. Prior catalog alias repair remains a separate verification item. No cleanup or gameplay changes in this checkpoint.

| Game | Primary route | Cover image in markup | Runtime audit |
|---|---|---|---|
| Udder Descent | ./udder-descent/ | Present | Pending |
| Ragdoll Box | ./ragdoll-box/?v=0.8.5 | Present | Pending |
| Harvest '96 | ./harvest-96/ | Present | Pending |
| Ballistics Lab | ./ballistics-lab/ | Present | Pending |
| Sector Zero | ./sector-zero/ | Present | Pending |
| Dummy Lab | ./dummy-lab-w18/ | Present | Pending |
| Sanctuary | ./sanctuary/ | Present | Pending |
| Dojo X | ./dojo/?v=1e | Present | Pending |
| PAC-MAN | ./pacman/ | Present | Pending |
| Night Watch | ./night-watch/ | Present | Pending |
| Backyard Astronaut | ./backyard-astronaut/v2/ | Present | Pending |
| Brick Breaker | ./brick-breaker/?v=0.3 | Present | Pending |
| The Meeting Seam | ./meeting-seam/ | Present | Pending |
| SNAKE — LCD Organic | ./snake/?v=0.1.15 | Present | Pending |
| RICOCHET | ./ricochet/?v=0.5.1 | Present | Pending |
| Lunar Angler | ./lunar-angler/?v=0.2 | Missing | Pending |
| Creatture | ./creatture/?v=0.1.8 | Present | Pending |
| EXOHOSTILE | ./exohostile/?v=0.2 | Missing | Pending |
| Throw Lab | ./throw-lab/?v=12 | Missing | Pending |
| TENPIN | ./tenpin/?v=0.2.0 | Missing | Pending |
| Candy Land Sewer | ./candy-land-sewer/?v=0.6.0 | Missing | Pending |
| Salticid | ./salticid/?v=0.2.0 | Missing | Pending |
| Floor 20 — Reclaimed | ./floor-20/?v=16 | Missing | Pending |
| Electrocute Stuff | ./electrocute-stuff/?v=3 | Missing | Pending |
| Through the Boards | ./through-the-boards/?v=0.16 | Missing | Pending |
| VOIDRUNNER | ./voidrunner/ | Present | Pending |
| Innuendo Town | ./innuendo-town/ | Present | Pending |
| Pull It Out | ./pull-it-out/ | Present | Pending |
| Bump Hoppers | ./bump-hoppers/?v=0.2.1 | Missing | Pending |
| Chocolate Overload | ./chocolate-overload/ | Present | Pending |

## Open work

- High: launch and input smoke tests, starting with previously reported Dojo X initialization failure.
- Medium: capture genuine covers for missing entries; verify manifest provenance.
- Medium: inspect alternate releases, references and storage guard before any deletion; no bytes reclaimed.
- Pending: project-level substantive commit dates, CI results, Drive inventory and live route verification.
- Rotate through pending rows; record revision, reproduction, severity, fix commit, test evidence and deployment separately. Preserve historical releases and concurrent work.

## 2026-12-02 13:03 EST — repair verification checkpoint

- Catalog refreshed: 30 game cards; source blob `b217f71864415d3043651e1ef5cd8fc951e70350` unchanged from previous checkpoint.
- Dojo X: high-severity save queue rejection, missing seed archive and empty ranked archive guards committed in `49e3e45e71aa0d2202ab8b8844b4111e46179bfb`; current app blob `ffb5b3a8941778cb290c29f8c076d06c4a0e6f0e` inspected. Dedicated fault-injection tests remain pending.
- Push CI for that commit: storage guard [pass](https://github.com/euclidi/euclidi-games/actions/runs/46908488150), documentation [pass](https://github.com/euclidi/euclidi-games/actions/runs/46908488279), shared automated playtesting [pass](https://github.com/euclidi/euclidi-games/actions/runs/46908488221), catalog audit [pass](https://github.com/euclidi/euclidi-games/actions/runs/46908488260). Playtest job confirms Chromium setup, selftest and recorded desktop replay steps passed; per-game coverage and specific Dojo fault cases not established.
- Live deployment, screenshots, Drive inventory, inactivity ranking and storage deletion candidates remain unverified. No bytes reclaimed or new gameplay repairs in this checkpoint. Next: inspect per-game test evidence and rotate to next pending game.
