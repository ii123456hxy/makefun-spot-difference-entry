# Twin Postcards — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ii123456hxy/makefun-spot-difference-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ii123456hxy/makefun-spot-difference-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Entry for the [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) bounty on [make.fun](https://make.fun).

Two near-identical postcards, a handful of quiet changes. Find them all before the timer runs out.

## How to play

- Three hand-drawn-by-code scenes: **Seaside Harbor** (7 differences), **Mountain Cabin** (8), **Dusk Market** (9). Every scene is painted procedurally on canvas — no image or audio files, no network requests, works offline.
- Click either postcard where they differ. A ring marks each find; the counter and progress dots track how many remain.
- The countdown bar turns red under 30 seconds. A wrong click shakes the postcard and costs 5 seconds.
- **Hint** (3 per level) pulses a ring around a hiding difference and costs 15 seconds.
- Finish a level to earn 1–3 stars based on time left, mistakes and hints; finish all three for a total score.
- Keys: **H** hint, **R** restart, **1–3** switch level. Sounds are synthesized live with WebAudio.

## Run it

Serve the game folder with any static server, then open it in a desktop browser:

    node serve.ts

or open `game/index.html` through a local server of your choice. A demo mode for screenshots lives at `?shot=1` … `?shot=4` (mid-game states with the timer frozen).

`main.ts` is the bounty entrypoint: it copies `game/` and `screenshots/` to `/output` and writes the judge's `dossier.json`.

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

## Layout

- `game/index.html` — page and HUD
- `game/src/style.css` — postcard-table styling
- `game/src/scenes.js` — the three procedural scene painters
- `game/src/levels.js` — level and difference data
- `game/src/game.js` — state, input, timer, markers
- `game/src/audio.js` — synthesized sound effects
