# The Keeper's Last Light

[![best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sheeves-Colessor/tiny-point-and-click-game-2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sheeves-Colessor/tiny-point-and-click-game-2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click adventure, played in a desktop browser from static files.
You are Wren, the new keeper of Grey Gull Lighthouse, on your first night.
The fishing boat *Merry Meg* is due before dark, and the great lamp is cold.

Click around the cottage: talk to Tibbles the cat (she remembers what you
did), find the brass key, open the old keeper's desk, read his letter, and
carry oil and matches up the winding stair. Oil first, flame second,
shutters last — then the beam goes out over the sea and the boat comes home.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Left click walks Wren to a hotspot and uses it; click an inventory item to
hold it, then click something to use it there. Right-click (or Escape) puts
an item away. Tab lights up every hotspot. Enter reads the next dialogue
line. No network requests, no libraries: canvas 2D and WebAudio blips only.

## Layout

- `game/index.html` — the page and canvas
- `game/src/main.js` — boot, game loop, `?shot=` staging
- `game/src/config.js` — scenes, hotspots, items, dialogue
- `game/src/world.js` — state, walking, inventory, puzzles, the remembering cat
- `game/src/render.js` — all canvas painting: scenes, keeper, cat, lamp, HUD
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized WebAudio blips
- `game/src/shots.js` — staged screenshot states
- `screenshots/` — four real renders of the game (1280x720)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. An entry for the make.fun
[best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty.
