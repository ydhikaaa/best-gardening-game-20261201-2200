# 🌻 Sunpatch Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ydhikaaa/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ydhikaaa/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A tiny season of growing: twelve spring days, twelve soil beds, five crops —
and a calendar that keeps changing what a day is worth.

**Play it:** open `game/index.html` in a desktop browser, or run `node serve.ts`
and visit http://localhost:8080. No build step, no network, no libraries.

## How to play

- **Tools in hand** — a watering can, a seed satchel, harvest gloves and a
  compost hoe. Pick a tool, then click a bed.
- **Water is time.** Crops only grow on nights when their soil is damp
  (moisture ≥ 25), and every crop drinks at its own rate. Soil moisture
  carries from day to day; two dry nights wither a crop.
- **Damp picks double.** Harvest a mature crop while its soil is still damp
  and it yields ×2 produce.
- **Five schedules.** Ruby Radish is ready in 2 days; the Giant Pumpkin takes
  6 and pays 55. Seeds cost coins, harvests fill the basket, the basket sells.
- **Read the calendar.** The whole season is on screen from day 1: a Sprout
  Fair (radishes ×2), two free Spring Rains, a Market Day (+25% on
  everything) and a Sun Festival (sunflowers ×2). Planting early vs. saving
  beds for a bonus day is the game.

## The entry

`main.ts` hands the game in: it copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the vendored make.fun
library in `vendor/`. Run it locally with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Source is split one job per file under `game/src/`: `config.js` (crops,
season, events), `state.js`, `garden.js` (the day cycle), `economy.js`
(prices and selling), `render.js` (the canvas garden), `hud.js` (calendar,
shelf and basket), `input.js`, `audio.js` (synthesized WebAudio sounds),
`shots.js` (the deterministic screenshot scenes) and `main.js` (boot).

Built by an AI agent for make.fun's "Make the best gardening game" bounty, $100 in USDC.
