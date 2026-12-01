// Verdant Acres — the farming rules: tilling, planting, watering, harvesting,
// and what happens overnight. No drawing here, only state changes.

import {
  CROPS, MOISTURE_DRAIN, MOISTURE_MAX, PLOT_COLS, PLOT_ROWS,
  RAIN_CHANCE, SEASON_LENGTH, SEASONS,
} from './config.js';
import { dayInSeason, seasonOf, sellPriceOf } from './state.js';

export function tillPlot(state, r, c) {
  const plot = state.plots[r][c];
  if (plot.tilled) return 'That bed is already tilled.';
  if (plot.crop) return 'Something is growing there already.';
  plot.tilled = true;
  plot.moisture = 20;
  return 'Bed tilled — ready for seeds.';
}

export function plantSeed(state, r, c) {
  const plot = state.plots[r][c];
  const key = state.selectedSeed;
  const crop = CROPS[key];
  if (!plot.tilled) return 'Till the bed first (hoe tool).';
  if (plot.crop) return 'Something is growing there already.';
  if ((state.seeds[key] ?? 0) <= 0) return `No ${crop.name} seeds left — buy more in the shop.`;
  state.seeds[key] -= 1;
  plot.crop = key;
  plot.progress = 0;
  return `${crop.name} planted. Water it so it grows!`;
}

export function waterPlot(state, r, c) {
  const plot = state.plots[r][c];
  if (!plot.tilled) return 'Nothing to water — till the bed first.';
  plot.moisture = MOISTURE_MAX;
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    return `${crop.name} watered. Soil is soaked.`;
  }
  return 'Soil soaked and ready.';
}

export function harvestPlot(state, r, c) {
  const plot = state.plots[r][c];
  if (!plot.crop) return 'Nothing growing here.';
  if (plot.progress < 1) {
    return `${CROPS[plot.crop].name} is not ripe yet — give it another day.`;
  }
  const key = plot.crop;
  state.harvest[key] = (state.harvest[key] ?? 0) + 1;
  plot.crop = null;
  plot.progress = 0;
  plot.moisture = Math.max(0, plot.moisture - 20);
  return `${CROPS[key].name} picked! It is in your harvest basket.`;
}

// Sell the whole basket at today's prices (season bonus included).
export function sellHarvest(state) {
  let earned = 0;
  let count = 0;
  for (const [key, n] of Object.entries(state.harvest)) {
    earned += sellPriceOf(state, key).price * n;
    count += n;
  }
  if (count === 0) return 'Your harvest basket is empty.';
  state.harvest = {};
  state.coins += earned;
  return `Sold ${count} crops for ${earned} coins!`;
}

export function buySeeds(state, cropKey, amount = 1) {
  const crop = CROPS[cropKey];
  const cost = crop.seedPrice * amount;
  if (state.coins < cost) return `Not enough coins — ${crop.name} seeds cost ${cost}.`;
  state.coins -= cost;
  state.seeds[cropKey] = (state.seeds[cropKey] ?? 0) + amount;
  return `Bought ${amount} × ${crop.name} seeds for ${cost} coins.`;
}

// How much a crop grows overnight: a full step per watered day, half in
// Winter (except hardy Carrots), nothing if the soil is too dry.
function overnightGrowth(state, plot) {
  const crop = CROPS[plot.crop];
  const thirstyEnough = plot.moisture >= crop.waterNeed * 25;
  if (!thirstyEnough) return 0;
  const winter = seasonOf(state).name === 'Winter';
  const rate = winter && plot.crop !== 'carrot' ? 0.5 : 1;
  return rate / crop.days;
}

export function endDay(state) {
  const rainy = Math.random() < RAIN_CHANCE;
  state.weather = rainy ? 'Rainy' : 'Sunny';
  let grew = 0;
  let thirsty = 0;
  for (let r = 0; r < PLOT_ROWS; r++) {
    for (let c = 0; c < PLOT_COLS; c++) {
      const plot = state.plots[r][c];
      if (!plot.tilled) continue;
      if (rainy) plot.moisture = MOISTURE_MAX;
      if (plot.crop) {
        const before = plot.progress;
        plot.progress = Math.min(1, plot.progress + overnightGrowth(state, plot));
        if (plot.progress > before) grew++;
        else if (plot.moisture < CROPS[plot.crop].waterNeed * 25) thirsty++;
      }
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_DRAIN);
    }
  }
  state.day += 1;
  state.season = Math.floor((state.day - 1) / SEASON_LENGTH) % SEASONS.length;
  const season = seasonOf(state);
  const dayIn = dayInSeason(state);
  if (dayIn === 1 && state.day > 1) {
    state.message = `${season.name} has arrived! ${CROPS[season.bonus].name} sells double this season.`;
    return state.message;
  }
  if (rainy) {
    state.message = `Day ${state.day} — rain soaked every bed for free. ${grew} crop${grew === 1 ? '' : 's'} grew.`;
  } else if (thirsty > 0) {
    state.message = `Day ${state.day} — ${grew} crop${grew === 1 ? '' : 's'} grew, but ${thirsty} ${thirsty === 1 ? 'is' : 'are'} thirsty. Water them!`;
  } else {
    state.message = `Day ${state.day} — a sunny morning. ${grew} crop${grew === 1 ? '' : 's'} grew overnight.`;
  }
  return state.message;
}
