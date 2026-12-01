// Verdant Acres — the whole game state in one plain object, plus the small
// helpers that read it. Nothing here touches the canvas or the network.

import {
  BONUS_MULT, CROPS, PLOT_COLS, PLOT_ROWS, SEASONS, SEASON_LENGTH,
  START_COINS, START_SEEDS,
} from './config.js';

export function freshPlot() {
  return { tilled: false, crop: null, progress: 0, moisture: 0 };
}

export function newGameState() {
  const plots = [];
  for (let r = 0; r < PLOT_ROWS; r++) {
    const row = [];
    for (let c = 0; c < PLOT_COLS; c++) row.push(freshPlot());
    plots.push(row);
  }
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: {},
    plots,
    tool: 'water',
    selectedSeed: 'lettuce',
    weather: 'Sunny',
    message: 'Welcome to Verdant Acres! Till a bed, plant a seed, then water it.',
    cursor: { x: 640, y: 360, inside: false },
    overPlot: null,
    showHelp: true,
    muted: false,
    season: 0,
  };
}

export function seasonOf(state) {
  return SEASONS[state.season % SEASONS.length];
}

export function dayInSeason(state) {
  return ((state.day - 1) % SEASON_LENGTH) + 1;
}

export function daysLeftInSeason(state) {
  return SEASON_LENGTH - dayInSeason(state);
}

export function sellPriceOf(state, cropKey) {
  const crop = CROPS[cropKey];
  const bonus = seasonOf(state).bonus === cropKey;
  return { price: crop.sellPrice * (bonus ? BONUS_MULT : 1), bonus };
}

export function harvestCount(state) {
  return Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
}

export function harvestValue(state) {
  let total = 0;
  for (const [key, n] of Object.entries(state.harvest)) {
    total += sellPriceOf(state, key).price * n;
  }
  return total;
}

// Deterministic staged states for the screenshots (?shot=cover|planting|harvest).
// These only run when the page is opened with a ?shot= query, never in normal play.
export function applyShot(state, shot) {
  state.showHelp = false;
  const setPlot = (r, c, cropKey, progress, moisture, tilled = true) => {
    const plot = state.plots[r][c];
    plot.tilled = tilled;
    plot.crop = cropKey;
    plot.progress = progress;
    plot.moisture = moisture;
  };
  if (shot === 'planting') {
    state.day = 1;
    state.season = 0;
    state.tool = 'hoe';
    state.selectedSeed = 'tomato';
    state.weather = 'Sunny';
    state.message = 'Fresh beds, tilled and ready. Pick a seed packet and plant!';
    state.cursor = { x: 430, y: 300, inside: true };
    for (let r = 0; r < PLOT_ROWS; r++) {
      for (let c = 0; c < PLOT_COLS; c++) {
        state.plots[r][c].tilled = r < 2 || c < 3;
        state.plots[r][c].moisture = r < 2 ? 55 : 0;
      }
    }
    setPlot(0, 0, 'lettuce', 0.15, 80);
    setPlot(0, 1, 'carrot', 0.1, 80);
    return;
  }
  if (shot === 'harvest') {
    state.day = 20;
    state.season = 1;
    state.tool = 'harvest';
    state.selectedSeed = 'sunflower';
    state.weather = 'Sunny';
    state.coins = 86;
    state.seeds = { lettuce: 1, carrot: 2, tomato: 1, sunflower: 3, pumpkin: 1 };
    state.harvest = { tomato: 4, sunflower: 3, pumpkin: 2, carrot: 5 };
    state.message = 'A rich Summer harvest! Pick the ripe crops, then sell them.';
    state.cursor = { x: 300, y: 260, inside: true };
    setPlot(0, 0, 'tomato', 1, 40);
    setPlot(0, 1, 'tomato', 1, 35);
    setPlot(0, 2, 'sunflower', 1, 30);
    setPlot(0, 3, 'sunflower', 1, 30);
    setPlot(0, 4, 'pumpkin', 1, 25);
    setPlot(0, 5, 'pumpkin', 0.8, 45);
    setPlot(1, 0, 'carrot', 1, 40);
    setPlot(1, 1, 'carrot', 1, 40);
    setPlot(1, 2, 'lettuce', 1, 50);
    setPlot(1, 3, 'tomato', 0.7, 60);
    setPlot(1, 4, 'sunflower', 0.85, 55);
    setPlot(1, 5, 'pumpkin', 0.55, 60);
    setPlot(2, 0, 'lettuce', 0.4, 70);
    setPlot(2, 1, 'carrot', 0.5, 70);
    setPlot(2, 2, 'tomato', 0.45, 65);
    setPlot(2, 3, 'sunflower', 0.35, 75);
    setPlot(2, 4, 'pumpkin', 0.3, 80);
    setPlot(2, 5, 'lettuce', 0.2, 85);
    setPlot(3, 0, 'carrot', 0.25, 90);
    setPlot(3, 1, 'tomato', 0.15, 90);
    setPlot(3, 2, 'sunflower', 0.1, 95);
    setPlot(3, 3, 'pumpkin', 0.05, 95);
    setPlot(3, 4, 'lettuce', 0.1, 90);
    setPlot(3, 5, 'carrot', 0.2, 85);
    return;
  }
  // Default: cover — mid-Summer garden, crops at every stage, can in hand.
  state.day = 14;
  state.season = 1;
  state.tool = 'water';
  state.selectedSeed = 'sunflower';
  state.weather = 'Sunny';
  state.coins = 47;
  state.seeds = { lettuce: 2, carrot: 3, tomato: 2, sunflower: 4, pumpkin: 1 };
  state.harvest = { carrot: 3, lettuce: 2 };
  state.message = 'Summer, day 4 — Sunflowers sell double this season!';
  state.cursor = { x: 560, y: 330, inside: true };
  setPlot(0, 0, 'lettuce', 1, 45);
  setPlot(0, 1, 'lettuce', 0.7, 60);
  setPlot(0, 2, 'carrot', 0.5, 70);
  setPlot(0, 3, 'carrot', 0.2, 85);
  setPlot(0, 4, 'tomato', 0.85, 50);
  setPlot(0, 5, 'tomato', 0.4, 65);
  setPlot(1, 0, 'sunflower', 1, 35);
  setPlot(1, 1, 'sunflower', 0.75, 55);
  setPlot(1, 2, 'sunflower', 0.45, 70);
  setPlot(1, 3, 'sunflower', 0.15, 90);
  setPlot(1, 4, 'pumpkin', 0.6, 60);
  setPlot(1, 5, 'pumpkin', 0.25, 80);
  setPlot(2, 0, 'carrot', 1, 40);
  setPlot(2, 1, 'tomato', 1, 30);
  setPlot(2, 2, 'lettuce', 0.35, 75);
  setPlot(2, 3, 'carrot', 0.65, 55);
  setPlot(2, 4, 'sunflower', 0.9, 45);
  setPlot(2, 5, 'pumpkin', 0.1, 95);
  setPlot(3, 0, 'lettuce', 0.55, 65);
  setPlot(3, 1, 'carrot', 0.3, 80);
  setPlot(3, 2, 'tomato', 0.2, 85);
  setPlot(3, 3, 'sunflower', 0.55, 70);
  setPlot(3, 4, 'pumpkin', 0.45, 75);
  setPlot(3, 5, 'lettuce', 0.9, 50);
}
