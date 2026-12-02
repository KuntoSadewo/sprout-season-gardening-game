// Sprout & Season — the player's hands: mouse clicks on beds, tools,
// seed rows and buttons, plus the keyboard shortcuts the panel advertises.
// Every action answers at once with a message and a sound.

import { CROPS } from './config.js';
import { endDay } from './calendar.js';
import { buySeed, sellBasket } from './economy.js';
import { harvestBed, plantBed, waterBed } from './garden.js';
import { buyRect, cropRowRect, endDayRect, inside, plotRect, sellRect, toolRect } from './render.js';
import { soundCoin, soundError, soundHarvest, soundPlant, soundWater } from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function actOnBed(state, bedIndex) {
  if (state.tool === 'plant') {
    const before = state.plots[bedIndex].crop;
    state.message = plantBed(state, bedIndex, state.selectedCrop);
    if (state.plots[bedIndex].crop !== before) soundPlant(); else soundError();
  } else if (state.tool === 'water') {
    state.message = waterBed(state, bedIndex);
    soundWater();
  } else {
    const before = state.harvest.reduce((a, b) => a + b, 0);
    state.message = harvestBed(state, bedIndex);
    if (state.harvest.reduce((a, b) => a + b, 0) > before) soundHarvest(); else soundError();
  }
}

export function attachInput(canvas, state, rng) {
  canvas.addEventListener('click', (event) => {
    if (state.summary) {
      state.summary = null;
      return;
    }
    const { x, y } = canvasPoint(canvas, event);
    for (let i = 0; i < state.plots.length; i += 1) {
      if (inside(plotRect(i), x, y)) {
        actOnBed(state, i);
        return;
      }
    }
    for (const tool of ['plant', 'water', 'harvest']) {
      if (inside(toolRect(tool), x, y)) {
        state.tool = tool;
        state.message = tool === 'plant' ? 'Planting hands ready — pick a seed, then a bed.' : tool === 'water' ? 'Watering can in hand — click a bed to soak it.' : 'Harvest hands ready — click a ripe bed.';
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (inside(buyRect(i), x, y)) {
        const before = state.coins;
        state.message = buySeed(state, i);
        if (state.coins !== before) soundCoin(); else soundError();
        return;
      }
      if (inside(cropRowRect(i), x, y)) {
        state.selectedCrop = i;
        state.tool = 'plant';
        state.message = `${CROPS[i].name} seeds in hand — click an empty bed.`;
        return;
      }
    }
    if (inside(sellRect(), x, y)) {
      const before = state.coins;
      state.message = sellBasket(state);
      if (state.coins !== before) soundCoin(); else soundError();
      return;
    }
    if (inside(endDayRect(), x, y)) {
      endDay(state, rng);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (state.summary) {
      state.summary = null;
      return;
    }
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') {
      state.selectedCrop = Number(key) - 1;
      state.tool = 'plant';
      state.message = `${CROPS[state.selectedCrop].name} seeds in hand — click an empty bed.`;
    } else if (key === 'w') {
      state.tool = 'water';
      state.message = 'Watering can in hand — click a bed to soak it.';
    } else if (key === 'h') {
      state.tool = 'harvest';
      state.message = 'Harvest hands ready — click a ripe bed.';
    } else if (key === 'b') {
      state.message = buySeed(state, state.selectedCrop);
    } else if (key === 's') {
      state.message = sellBasket(state);
    } else if (key === 'enter') {
      endDay(state, rng);
    }
  });
}
