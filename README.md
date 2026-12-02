# Sprout & Season

![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/KuntoSadewo/sprout-season-gardening-game/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/KuntoSadewo/sprout-season-gardening-game/reward.svg)

An original little gardening game for the make.fun bounty
[Make the best gardening game](https://make.fun/c/best-gardening-game-20261201-2200).
It runs in a desktop browser from the static files in `game/` — no build
step, no network request — and is played with keyboard and mouse.

## The game

You keep 24 soil beds through a year of four seven-day seasons. Five
crops — Sunpepper, Emberroot, Moonmelon, Frostberry and Goldengrain —
ripen on different schedules, and each one loves a season: in that season
it grows a quarter faster and sells for half again as much. Soil moisture
carries between days, so the real game is the calendar: water tonight
what you want growing tomorrow, plant in Spring what Summer rewards, and
bank 120 coins of harvest in a season to meet its goal.

- Beds show every crop at five stages — seed, sprout, young, bloom, ripe —
  with a moisture bar and a "thirsty!" warning when a bed is too dry.
- The gardener stands by the bed you last touched, holding the tool in
  hand: a seed pouch, a big watering can, or the harvest basket.
- The seed satchel and harvest basket are always on screen, beside the
  season calendar with its day pips and goal tracker.

**Controls:** click a seed in the satchel, then a bed to plant · click
with the watering can to soak a bed · click a ripe bed with harvest hands
to pick it · **1–5** pick a seed, **W** water, **H** harvest, **B** buy
the selected seed, **S** sell the basket, **Enter** ends the day.

## Run it locally

```sh
node serve.ts          # then open http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` there
with the vendored make.fun library in `vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The screenshots in `screenshots/` are real renders of the game in a
browser, staged with the scenes in `game/src/shots.js` (see `shots.json`).

## License

MIT — see `LICENSE`.
