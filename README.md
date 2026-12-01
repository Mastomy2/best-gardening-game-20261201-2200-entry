# 🌱 Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Mastomy2/best-gardening-game-20261201-2200-entry/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Mastomy2/best-gardening-game-20261201-2200-entry/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Grow tomatoes, carrots, pumpkins and sunflowers through four seasons in the garden of Mina, a gardener with a trusty watering can.

## How to play

- **Plant** — pick a seed (keys `1`–`4` or click the inventory) and click an empty bed.
- **Water** — press `W` for the watering can, then click a planted bed. Watered soil stays moist into the next day.
- **Harvest** — click a glowing `READY!` crop, or press `E` near one.
- **Sell** — press `S` or click SELL to sell the harvest basket at the market stall.
- **Next day** — press `N` or click NEXT DAY. Watered crops grow; in-season crops grow faster and sell for **2×**.
- **Walk** — arrow keys (or `A`/`D`) or click anywhere to walk Mina there.
- **Buy seeds** — press `B` or click BUY SEED.

Seasons turn every 7 days: Spring → Summer → Autumn → Winter. A full year (28 days) completes the run — beat your daily coin goal each day.

## Screenshots

The cover shows the garden in Summer with crops at every growth stage: seeds, sprouts, growing plants and ready crops, Mina holding her watering can, the seed & harvest inventory on the left, and the season calendar on the right.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files. `main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts`.

## Original work

Sunpatch Garden is an original game: its own idea, art, sounds and names. Art is drawn in code (canvas vector shapes), sounds are synthesized with WebAudio. No assets from any commercial game.
