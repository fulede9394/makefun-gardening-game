// Verdant Acres — mouse + keyboard. Clicks land on plots, tools, seed rows
// and buttons through the hit zones render.js publishes; keys mirror them.

import { CROP_ORDER } from './config.js';
import { buySeeds, endDay, harvestPlot, plantSeed, sellHarvest, tillPlot, waterPlot } from './crops.js';
import { hitZones } from './render.js';
import { sfx } from './audio.js';

function inside(x, y, z) {
  return z && x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h;
}

function useTool(state, r, c) {
  const plot = state.plots[r][c];
  let note;
  let sound = sfx.error;
  if (state.tool === 'hoe') { note = tillPlot(state, r, c); if (plot.tilled) sound = sfx.till; }
  else if (state.tool === 'plant') { note = plantSeed(state, r, c); if (plot.crop) sound = sfx.plant; }
  else if (state.tool === 'water') { note = waterPlot(state, r, c); sound = sfx.water; }
  else { note = harvestPlot(state, r, c); if (!plot.crop) sound = sfx.error; else sound = sfx.harvest; }
  state.message = note;
  sound(state.muted);
}

export function attachInput(canvas, state) {
  const toCanvas = (evt) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (evt) => {
    const pos = toCanvas(evt);
    state.cursor = { x: pos.x, y: pos.y, inside: true };
    const zones = hitZones(state);
    state.overPlot = null;
    for (const z of zones.plots) {
      if (inside(pos.x, pos.y, z)) { state.overPlot = { r: z.r, c: z.c }; break; }
    }
  });
  canvas.addEventListener('mouseleave', () => {
    state.cursor.inside = false;
    state.overPlot = null;
  });

  canvas.addEventListener('click', (evt) => {
    const pos = toCanvas(evt);
    const zones = hitZones(state);
    for (const z of zones.plots) {
      if (inside(pos.x, pos.y, z)) { useTool(state, z.r, z.c); return; }
    }
    for (const z of zones.tools) {
      if (inside(pos.x, pos.y, z)) { state.tool = z.key; state.message = `Tool: ${z.key}.`; return; }
    }
    for (const z of zones.seeds) {
      if (inside(pos.x, pos.y, z)) {
        // Clicking a seed row selects it; clicking its Buy corner buys one.
        if (pos.x > z.x + z.w - 60) {
          state.message = buySeeds(state, z.key, 1);
          sfx.coin(state.muted);
        } else {
          state.selectedSeed = z.key;
          state.tool = 'plant';
          state.message = `${z.key} seeds selected — click a tilled bed to plant.`;
        }
        return;
      }
    }
    if (inside(pos.x, pos.y, zones.sell)) {
      state.message = sellHarvest(state);
      sfx.coin(state.muted);
      return;
    }
    if (inside(pos.x, pos.y, zones.endDay)) {
      state.message = endDay(state);
      sfx.day(state.muted);
      return;
    }
    if (inside(pos.x, pos.y, zones.help)) { state.showHelp = !state.showHelp; return; }
    if (inside(pos.x, pos.y, zones.mute)) { state.muted = !state.muted; return; }
  });

  window.addEventListener('keydown', (evt) => {
    if (evt.key === ' ') { evt.preventDefault(); state.message = endDay(state); sfx.day(state.muted); return; }
    const toolKeys = { 1: 'hoe', 2: 'plant', 3: 'water', 4: 'harvest' };
    if (toolKeys[evt.key]) { state.tool = toolKeys[evt.key]; state.message = `Tool: ${state.tool}.`; return; }
    const seedKeys = { q: 0, w: 1, e: 2, r: 3, t: 4 };
    const idx = seedKeys[evt.key.toLowerCase()];
    if (idx !== undefined) {
      state.selectedSeed = CROP_ORDER[idx];
      state.tool = 'plant';
      state.message = `${CROP_ORDER[idx]} seeds selected.`;
      return;
    }
    if (evt.key.toLowerCase() === 'h') { state.showHelp = !state.showHelp; return; }
    if (evt.key.toLowerCase() === 'm') { state.muted = !state.muted; return; }
    if (evt.key === 'Enter') { state.message = endDay(state); sfx.day(state.muted); }
  });
}
