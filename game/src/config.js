// Sprout & Season — the data tables: crops, seasons and the garden's shape.
// What things *are* lives here; how they behave lives in garden.js,
// calendar.js and economy.js, and how they look lives in render.js.

export const PLOT_COLS = 6;
export const PLOT_ROWS = 4;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

// Four seasons of seven days each make one garden year. Rain waters every
// bed for free; each season also has a mood colour for the sky and grass.
export const SEASONS = [
  { name: 'Spring', days: 7, rainChance: 0.45, sky: '#a8dcf0', grass: '#79c25e', mood: 'gentle rain' },
  { name: 'Summer', days: 7, rainChance: 0.15, sky: '#8ecdf5', grass: '#6fb84f', mood: 'long hot days' },
  { name: 'Autumn', days: 7, rainChance: 0.35, sky: '#f7cf9a', grass: '#a3ad55', mood: 'golden light' },
  { name: 'Winter', days: 7, rainChance: 0.25, sky: '#dde9f2', grass: '#b9cdc2', mood: 'quiet frost' },
];

// The five crops pay off on different schedules. A crop that "loves" the
// current season grows a quarter faster and sells for half again as much,
// which is the game's central choice: plant for now, or for the season
// that is coming. `days` is how many watered days it needs to ripen.
export const CROPS = [
  { id: 'sunpepper', name: 'Sunpepper', days: 3, seedPrice: 4, sellPrice: 15, loves: 'Summer', startSeeds: 6, leaf: '#3f9e4d', fruit: '#e2483d', accent: '#ffb03a' },
  { id: 'emberroot', name: 'Emberroot', days: 4, seedPrice: 6, sellPrice: 23, loves: 'Autumn', startSeeds: 5, leaf: '#4d8f3a', fruit: '#e07b39', accent: '#8a4b2a' },
  { id: 'moonmelon', name: 'Moonmelon', days: 5, seedPrice: 9, sellPrice: 36, loves: 'Spring', startSeeds: 4, leaf: '#357a44', fruit: '#8fd694', accent: '#2f6db3' },
  { id: 'frostberry', name: 'Frostberry', days: 6, seedPrice: 12, sellPrice: 50, loves: 'Winter', startSeeds: 4, leaf: '#3a7d8c', fruit: '#cfeeff', accent: '#5aa7c7' },
  { id: 'goldengrain', name: 'Goldengrain', days: 7, seedPrice: 15, sellPrice: 64, loves: 'Autumn', startSeeds: 3, leaf: '#7da23c', fruit: '#f2c230', accent: '#d99a16' },
];

export const START_COINS = 40;
export const SEASON_GOAL = 120; // harvest value banked in one season wins that season
export const MOISTURE_TO_GROW = 30; // a bed drier than this grows nothing that day
export const MOISTURE_PER_DAY = 35; // what a growing day drinks from the soil
export const RAIN_SOAK = 65; // what a rainy night pours into every bed
