// Sprout & Season — the money: buying seeds, selling the harvest basket,
// and the season bonus that rewards planting for the calendar.

import { CROPS } from './config.js';
import { seasonOf } from './state.js';

// What one harvested crop sells for right now: half again as much in the
// season it loves.
export function sellPriceNow(state, cropIndex) {
  const crop = CROPS[cropIndex];
  return crop.loves === seasonOf(state) ? Math.round(crop.sellPrice * 1.5) : crop.sellPrice;
}

export function basketValue(state) {
  return state.harvest.reduce((sum, count, i) => sum + count * sellPriceNow(state, i), 0);
}

export function buySeed(state, cropIndex) {
  const crop = CROPS[cropIndex];
  if (state.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds.`;
  state.coins -= crop.seedPrice;
  state.seeds[cropIndex] += 1;
  return `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
}

export function sellBasket(state) {
  const count = state.harvest.reduce((a, b) => a + b, 0);
  if (count === 0) return 'The harvest basket is empty.';
  const value = basketValue(state);
  state.coins += value;
  state.totalEarned += value;
  state.seasonEarned += value;
  state.harvest = state.harvest.map(() => 0);
  return `Sold ${count} crops for ${value} coins.`;
}
