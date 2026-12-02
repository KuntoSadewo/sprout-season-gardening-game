// Sprout & Season — the beds themselves: planting, watering, harvesting
// and the nightly growth that ties them together. A crop grows only on a
// day its bed is wet enough, and grows faster in the season it loves, so
// watering ahead of a dry spell is the game's quiet strategy.

import { CROPS, MOISTURE_PER_DAY, MOISTURE_TO_GROW } from './config.js';
import { seasonOf } from './state.js';

// The five visible stages of a crop, from a speck in the soil to ripe.
export function stageOf(plot) {
  if (plot.crop < 0) return 'empty';
  const progress = plot.age / CROPS[plot.crop].days;
  if (progress < 0.18) return 'seed';
  if (progress < 0.45) return 'sprout';
  if (progress < 0.72) return 'young';
  if (progress < 1) return 'bloom';
  return 'ripe';
}

export function isThirsty(plot) {
  return plot.crop >= 0 && stageOf(plot) !== 'ripe' && plot.moisture < MOISTURE_TO_GROW;
}

export function plantBed(state, bedIndex, cropIndex) {
  const plot = state.plots[bedIndex];
  if (plot.crop >= 0) return 'That bed is already planted.';
  if (state.seeds[cropIndex] <= 0) return `No ${CROPS[cropIndex].name} seeds left — buy more below.`;
  state.seeds[cropIndex] -= 1;
  plot.crop = cropIndex;
  plot.age = 0;
  state.farmerBed = bedIndex;
  return `${CROPS[cropIndex].name} planted. Keep its bed wet!`;
}

export function waterBed(state, bedIndex) {
  const plot = state.plots[bedIndex];
  plot.moisture = 100;
  state.farmerBed = bedIndex;
  return plot.crop >= 0 ? 'Watered deep. That crop will grow tonight.' : 'Watered the soil, ready for seeds.';
}

export function harvestBed(state, bedIndex) {
  const plot = state.plots[bedIndex];
  if (plot.crop < 0) return 'Nothing grows in that bed yet.';
  if (stageOf(plot) !== 'ripe') return 'Not ripe yet — give it more watered days.';
  const cropIndex = plot.crop;
  state.harvest[cropIndex] += 1;
  plot.crop = -1;
  plot.age = 0;
  state.farmerBed = bedIndex;
  return `${CROPS[cropIndex].name} harvested into the basket.`;
}

// One night of growth across every bed. Rain is applied by calendar.js
// before this runs. Returns how many crops ripened and how many stalled
// thirsty, for the night report.
export function growOvernight(state) {
  let ripened = 0;
  let thirsty = 0;
  const season = seasonOf(state);
  for (const plot of state.plots) {
    if (plot.crop < 0) {
      plot.moisture = Math.max(0, plot.moisture - 12);
      continue;
    }
    const wasRipe = stageOf(plot) === 'ripe';
    if (plot.moisture >= MOISTURE_TO_GROW) {
      const crop = CROPS[plot.crop];
      plot.age += crop.loves === season ? 1.25 : 1;
      plot.moisture = Math.max(0, plot.moisture - MOISTURE_PER_DAY);
    } else {
      thirsty += 1;
    }
    if (!wasRipe && stageOf(plot) === 'ripe') ripened += 1;
  }
  return { ripened, thirsty };
}
