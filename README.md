# 🌻 Verdant Acres

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/fulede9394/makefun-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/fulede9394/makefun-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

An original 2D canvas gardening game for the make.fun bounty
**"Make the best gardening game"** (`best-gardening-game-20261201-2200`).

You run a small garden through the seasons. Till beds, plant seeds, water
them, and harvest before the season turns. Every season rewards one crop
with double sell price — plant for the season, not just for speed — and a
rainy day soaks every bed for free. Soil moisture carries between days, so a
well-watered garden keeps growing even when you are busy elsewhere.

## How to play

Serve the `game/` folder with any static server (for example
`python3 -m http.server` inside `game/`) and open `index.html` in desktop
Chrome. No network requests — every file the game loads lives under `game/`.

- **Hoe (1)** — till a wild grass bed so it can be planted.
- **Plant (2)** — sow the selected seed in tilled soil.
- **Water (3)** — soak a bed. Crops only grow on damp soil; moisture drains
  overnight, so water again before ending the day.
- **Harvest (4)** — pick ripe crops into your harvest basket.
- **Seeds** — click a row in the seed inventory to select it, or press
  Q / W / E / R / T. Click **+ Buy** on a row to buy one more seed packet.
- **Sell all** — sells the whole harvest basket at today's prices.
- **End Day (Space / Enter)** — grow overnight. Watered crops advance one
  step; dry ones stall; rain waters everything for free.
- **H** — help, **M** — mute the little WebAudio blips.

## Crops

| Crop | Days to grow | Seed | Sells for | Notes |
| --- | --- | --- | --- | --- |
| Lettuce | 2 | 2c | 4c | Quick and crisp — Spring's bonus crop (×2) |
| Carrot | 3 | 3c | 7c | Hardy — the only crop that grows in Winter |
| Tomato | 4 | 4c | 10c | Juicy and thirsty, needs damp soil |
| Sunflower | 5 | 5c | 12c | Tall and golden — Summer's bonus crop (×2) |
| Pumpkin | 6 | 6c | 18c | A slow giant — Autumn's bonus crop (×2) |

Seasons last 10 days each: Spring → Summer → Autumn → Winter, then back to
Spring. The season calendar in the top bar always shows the day, the season,
and how many days are left in it.

## Screenshots

![Cover — a mid-Summer garden, crops at every stage, watering can in hand](screenshots/1-cover.jpg)
![Freshly tilled beds and seed packets](screenshots/2-planting.jpg)
![A rich Summer harvest](screenshots/3-harvest.jpg)

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`, copied from the kit unchanged).
- `game/index.html` + `game/src/` — the game itself, plain canvas, no
  libraries: `config.js` (crops/seasons tuning), `state.js` (game state +
  screenshot staging), `crops.js` (farming rules), `render.js` (all drawing),
  `input.js` (mouse + keyboard), `audio.js` (WebAudio synth blips),
  `main.js` (bootstrap + game loop).
- `screenshots/` — real renders of the game's own code in headless Chrome.

## License

MIT — see [LICENSE](LICENSE).
