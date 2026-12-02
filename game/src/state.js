// Sprout & Season — the game's state: one plain object the whole game
// passes around. garden.js grows it, economy.js spends it, calendar.js
// turns its days, render.js only ever reads it.

import { CROPS, PLOT_COUNT, START_COINS } from './config.js';

export function emptyPlot() {
  return { crop: -1, age: 0, moisture: 55 };
}

export function createGame() {
  return {
    year: 1,
    seasonIndex: 0, // into config.SEASONS
    dayOfSeason: 1, // 1-based, up to the season's length
    coins: START_COINS,
    totalEarned: 0,
    seasonEarned: 0,
    seeds: CROPS.map((crop) => crop.startSeeds),
    harvest: CROPS.map(() => 0),
    plots: Array.from({ length: PLOT_COUNT }, emptyPlot),
    tool: 'plant', // 'plant' | 'water' | 'harvest'
    selectedCrop: 0,
    weather: 'sun', // the weather rolled for tonight: 'sun' | 'rain'
    summary: null, // lines of the last night's report, while it is on screen
    message: 'Click a bed to plant your first seeds.',
    farmerBed: 7, // the bed the gardener is standing beside
    seasonWon: [false, false, false, false],
  };
}

export function seasonOf(state) {
  return ['Spring', 'Summer', 'Autumn', 'Winter'][state.seasonIndex];
}

export function dayLabel(state) {
  return `${seasonOf(state)} · Day ${state.dayOfSeason} · Year ${state.year}`;
}
