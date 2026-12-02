// Sprout & Season — staged scenes for the maker's screenshots. Opening
// the game with ?shot=cover|play|harvest|winter arranges a real garden
// mid-story — mixed growth stages, a stocked satchel and basket, the
// calendar on the right season — and the browser renders it exactly as
// it renders play. Nothing here is drawn that the game cannot draw.

import { CROPS } from './config.js';

function setBed(state, index, cropIndex, age, moisture) {
  const plot = state.plots[index];
  plot.crop = cropIndex;
  plot.age = age;
  plot.moisture = moisture;
}

// crop indexes: 0 sunpepper, 1 emberroot, 2 moonmelon, 3 frostberry, 4 goldengrain
const SCENES = {
  cover(state) {
    state.seasonIndex = 0;
    state.dayOfSeason = 4;
    state.coins = 86;
    state.totalEarned = 64;
    state.seasonEarned = 64;
    state.tool = 'water';
    state.farmerBed = 8;
    state.harvest = [2, 0, 1, 0, 0];
    state.seeds = [4, 3, 2, 3, 2];
    state.message = 'Watering the moonmelons deep before the dry spell.';
    const beds = [
      [0, 0, 3, 80], [1, 2, 3.8, 65], [2, 1, 2.2, 50], [3, 3, 1.5, 70], [4, 4, 0.8, 90], [5, -1, 0, 40],
      [6, 2, 5, 60], [7, 0, 2.4, 85], [8, 1, 4, 95], [9, 3, 3.0, 45], [10, 0, 0.9, 75], [11, 2, 0.5, 55],
      [12, -1, 0, 35], [13, 4, 4.0, 68], [14, 0, 3, 88], [15, 1, 3.2, 58], [16, 3, 4.6, 92], [17, 2, 2.8, 48],
      [18, 1, 0.4, 72], [19, 0, 1.8, 62], [20, 4, 5.6, 80], [21, 3, 6, 66], [22, -1, 0, 30], [23, 0, 0.2, 84],
    ];
    for (const [index, crop, age, moisture] of beds) if (crop >= 0) setBed(state, index, crop, age, moisture);
  },
  play(state) {
    state.seasonIndex = 1;
    state.dayOfSeason = 3;
    state.coins = 132;
    state.totalEarned = 210;
    state.seasonEarned = 74;
    state.tool = 'water';
    state.farmerBed = 15;
    state.weather = 'sun';
    state.harvest = [3, 1, 0, 0, 0];
    state.seeds = [2, 4, 3, 2, 1];
    state.message = 'Soaking the emberroot — the goldengrain next door is thirsty!';
    const beds = [
      [0, 0, 3, 70], [1, 0, 3, 55], [2, 2, 4.1, 64], [3, 4, 2.0, 12], [4, 1, 1.2, 44], [5, -1, 0, 50],
      [6, 2, 2.2, 78], [7, 3, 0.7, 90], [8, 0, 1.4, 38], [9, 1, 4, 82], [10, 4, 5.0, 26], [11, 0, 0.3, 60],
      [12, 1, 2.9, 52], [13, -1, 0, 33], [14, 2, 5, 71], [15, 1, 3.4, 100], [16, 0, 3, 47], [17, 3, 2.6, 58],
      [18, 4, 0.9, 81], [19, 0, 2.0, 29], [20, 1, 0.5, 67], [21, -1, 0, 41], [22, 2, 1.1, 74], [23, 0, 3, 88],
    ];
    for (const [index, crop, age, moisture] of beds) if (crop >= 0) setBed(state, index, crop, age, moisture);
  },
  harvest(state) {
    state.seasonIndex = 2;
    state.dayOfSeason = 6;
    state.coins = 214;
    state.totalEarned = 486;
    state.seasonEarned = 118;
    state.tool = 'harvest';
    state.farmerBed = 13;
    state.harvest = [1, 2, 1, 0, 3];
    state.seeds = [3, 2, 2, 4, 1];
    state.message = 'Goldengrain at its peak — everything ripe sells dear in Autumn.';
    const beds = [
      [0, 4, 7, 62], [1, 4, 7, 74], [2, 1, 4, 58], [3, 2, 5, 69], [4, 4, 6.2, 45], [5, 0, 3, 80],
      [6, 1, 4, 71], [7, 4, 7, 66], [8, 2, 3.3, 52], [9, 4, 5.8, 77], [10, 1, 2.6, 39], [11, -1, 0, 44],
      [12, 4, 7, 83], [13, 1, 4, 90], [14, 0, 1.6, 57], [15, 4, 7, 63], [16, 2, 5, 72], [17, 3, 1.9, 49],
      [18, 0, 0.6, 68], [19, 4, 4.4, 54], [20, 1, 4, 79], [21, -1, 0, 36], [22, 3, 3.8, 61], [23, 4, 7, 86],
    ];
    for (const [index, crop, age, moisture] of beds) if (crop >= 0) setBed(state, index, crop, age, moisture);
  },
  winter(state) {
    state.seasonIndex = 3;
    state.dayOfSeason = 5;
    state.coins = 268;
    state.totalEarned = 702;
    state.seasonEarned = 96;
    state.seasonWon = [true, true, true, false];
    state.tool = 'water';
    state.farmerBed = 7;
    state.harvest = [0, 0, 0, 2, 0];
    state.seeds = [5, 3, 2, 2, 2];
    state.message = 'Frostberries ripen in the cold — Winter pays them best of all.';
    const beds = [
      [0, 3, 6, 73], [1, 3, 4.9, 58], [2, -1, 0, 47], [3, 3, 6, 81], [4, 2, 1.3, 64], [5, 3, 2.2, 55],
      [6, 0, 0.8, 69], [7, 3, 6, 95], [8, 3, 3.6, 42], [9, -1, 0, 38], [10, 3, 5.4, 77], [11, 1, 1.0, 59],
      [12, 3, 2.9, 66], [13, 4, 3.1, 51], [14, 3, 6, 84], [15, 0, 2.1, 44], [16, -1, 0, 33], [17, 3, 4.2, 70],
      [18, 2, 0.4, 62], [19, 3, 1.7, 57], [20, 3, 6, 79], [21, 1, 2.4, 48], [22, 3, 0.9, 88], [23, -1, 0, 41],
    ];
    for (const [index, crop, age, moisture] of beds) if (crop >= 0) setBed(state, index, crop, age, moisture);
  },
};

export function applyShotScene(state, name) {
  const scene = SCENES[name];
  if (scene) scene(state);
  return Boolean(scene);
}

export function cropIndexById(id) {
  return CROPS.findIndex((crop) => crop.id === id);
}
