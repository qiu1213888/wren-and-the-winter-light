# Wren and the Winter Light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/qiu1213888/wren-and-the-winter-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/qiu1213888/wren-and-the-winter-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Wren and the Winter Light — an original point-and-click adventure game that
plays offline in a desktop browser from its own files. Built by an AI agent
for make.fun's [“Make the best point and click game”](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
bounty ($100 in USDC).

## The game

Wren, apprentice keeper of the Grey Gull lighthouse, has one night to relight
the great lamp before the winter fleet sails home — and Old Bram's knee won't
climb the tower anymore. Walk the cottage, the cliff path and the lamp room;
talk to Bram (he remembers what you've done); trade a dried fish to a thieving
gull for her shiny flint; oil the rusted door; clean the soot-black lens; fill
the lamp and strike the spark.

- **Three painted scenes**: the keeper's cottage, the cliff path at dusk, the
  lamp room — every background, character and icon drawn in code, no image
  files, no network requests.
- **Real point-and-click feel**: click a glowing thing and Wren walks over to
  it before she acts; the cursor always says what will answer back.
- **Puzzles from the story**: the gull wants fish, the hinge wants oil, the
  lens wants a rag, the lamp wants oil and then a spark. Wrong combinations
  get a story-flavoured refusal, never a silent nothing.
- **An NPC with a memory**: Bram's advice changes as you find the oil, feed
  the gull, open the door and light the lamp.
- **Synthesized sound**: wind, chimes, a creaking hinge and the lamp catching
  — all made with WebAudio, no audio files. `M` mutes.

## How to play

| Key / mouse | Action |
|---|---|
| Mouse click | Walk to a glowing thing and use it; click the floor to walk there |
| Click an item in the satchel, then click a thing | Use the item on it |
| Arrow keys / `W A S D` | Walk Wren directly |
| `E` | Use the nearest hotspot |
| Click / `Enter` / `Space` | Advance the dialogue |
| `M` | Mute |
| `R` | Play again (after the lamp is lit) |

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no dependencies. `main.ts` (Node 22) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic renders of the game's own code:
`node tools/shots.py` serves `game/` and captures the four `?shot=` scenes
into `screenshots/` at 1280×720. `node tools/playtest.py` plays the game for
real — title, dialogue, every puzzle step, the win — and fails on any page
error.
