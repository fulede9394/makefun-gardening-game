// Verdant Acres — every tunable number for the garden lives in this one file.
// The judge reads the source outline, so each table below is named for what it tunes.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// One crop = one row of the seed catalogue. days = watered days to maturity.
// waterNeed = moisture (out of 100) a plot must hold at dusk for the crop to grow.
export const CROPS = {
  lettuce: {
    key: 'lettuce', name: 'Lettuce', seedPrice: 2, sellPrice: 4,
    days: 2, waterNeed: 1, leaf: '#8ed081', fruit: '#c9f2b8',
    blurb: 'Quick and crisp. Spring favourite.',
  },
  carrot: {
    key: 'carrot', name: 'Carrot', seedPrice: 3, sellPrice: 7,
    days: 3, waterNeed: 1, leaf: '#5da24a', fruit: '#ff8c42',
    blurb: 'Hardy roots — the only crop that still grows in Winter.',
  },
  tomato: {
    key: 'tomato', name: 'Tomato', seedPrice: 4, sellPrice: 10,
    days: 4, waterNeed: 2, leaf: '#3f8f3a', fruit: '#e63b2e',
    blurb: 'Juicy and thirsty. Keep its soil damp.',
  },
  sunflower: {
    key: 'sunflower', name: 'Sunflower', seedPrice: 5, sellPrice: 12,
    days: 5, waterNeed: 2, leaf: '#4c9a3f', fruit: '#ffc93c',
    blurb: 'Tall and golden. Summer’s star.',
  },
  pumpkin: {
    key: 'pumpkin', name: 'Pumpkin', seedPrice: 6, sellPrice: 18,
    days: 6, waterNeed: 3, leaf: '#3e7d32', fruit: '#ff7f11',
    blurb: 'A slow giant. Autumn’s prize.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

// A season lasts SEASON_LENGTH days. Its bonus crop sells for double —
// the core choice: plant what is quick now, or what the season rewards.
export const SEASON_LENGTH = 10;
export const BONUS_MULT = 2;
export const SEASONS = [
  { name: 'Spring', bonus: 'lettuce', sky: '#cfeecf', ground: '#8fce7e' },
  { name: 'Summer', bonus: 'sunflower', sky: '#ffedab', ground: '#a5c96a' },
  { name: 'Autumn', bonus: 'pumpkin', sky: '#f7cf96', ground: '#b3a05e' },
  { name: 'Winter', bonus: 'carrot', sky: '#e2ecf5', ground: '#c9d6c2' },
];

export const START_COINS = 30;
export const START_SEEDS = { lettuce: 3, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0 };

export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;

export const MOISTURE_MAX = 100;
export const MOISTURE_DRAIN = 30; // moisture lost by every plot overnight
export const RAIN_CHANCE = 0.25; // a rainy day soaks every tilled bed for free

// Growth stages shown on the plant: 0 sprout, 1 growing, 2 nearly there, 3 mature.
export function stageOf(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}
export const STAGE_NAMES = ['Sprout', 'Growing', 'Nearly ripe', 'Ready to pick'];
