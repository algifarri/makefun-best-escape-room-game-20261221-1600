# The Clockmaker's Last Hour

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/algifarri/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/algifarri/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original escape room game for the
[make.fun best escape room game bounty](https://make.fun/bounty/best-escape-room-game-20261221-1600).

Elowen Vane, clockmaker and amateur astronomer, locked her observatory
workroom from the inside — then vanished. One room in a single frame:
an arched window over moonlit rooftops, a star chart, a bookshelf with
one hollow book, a grandfather clock stopped at 11:47, a work desk, a
brass telescope missing its lens, and a door with **three locks** — a
brass padlock, a 4-digit keypad, and three symbol dials. Every clue is
hidden in plain sight, and the final dials only open for a player who
has actually read the sky.

## Play

Static files, no build step, no network. Serve the folder and open the game:

```sh
node serve.ts          # then open http://localhost:8080
```

- **Mouse:** click what catches your eye; found objects land in the tray —
  click one to hold it, then click where it belongs.
- **Keyboard:** Tab + Enter searches the room, 1–5 hold items, digits type
  on the keypad, ←/→ turn a dial, H asks for a hint, Esc steps back, M mutes.
- Three difficulties (15:00 / 10:00 / 6:00 to midnight), staged hints that
  nudge before they tell, an objective checklist, and a score with grades.

## The puzzle chain

Rug corner → iron key → desk drawer → winding crank + Elowen's note →
wind the clock → brass key → padlock. The stopped clock face (11:47)
is the keypad code, in plain sight all along. A hollow book hides the
telescope lens; through clear glass, three lights burn in order —
MOON · COMET · STAR — which sets the dials. Then the door.

## Layout

`game/src/` — one job per file: `config.js` palette/layout/copy,
`state.js` the DOM-free puzzle machine (headlessly solvable),
`render.js` the procedural room, `closeups.js` keypad/dials/telescope/
note/clock/chart views, `hud.js` tray/checklist/screens, `input.js`
mouse+keyboard routing, `audio.js` synthesised sound, `shots.js`
screenshot staging through real play, `main.js` boot + frame loop.
`main.ts` hands in `game/` + `screenshots/` and writes `dossier.json`
via the kit's `vendor/makefun-game.ts`, unchanged.

MIT licensed. All art, names, puzzles and sounds are original and
generated in code — no external assets.
