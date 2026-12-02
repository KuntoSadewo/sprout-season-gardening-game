// Sprout & Season — the turning of days: weather is rolled at dusk, rain
// soaks every bed, crops grow overnight, and the calendar walks through
// four seven-day seasons and starts a new year after Winter.

import { RAIN_SOAK, SEASON_GOAL, SEASONS } from './config.js';
import { growOvernight } from './garden.js';
import { seasonOf } from './state.js';

// Ends the current day and returns the night's report lines, which the
// game shows until the player clicks into the new morning.
export function endDay(state, rng) {
  const lines = [];
  const season = SEASONS[state.seasonIndex];

  if (state.weather === 'rain') {
    for (const plot of state.plots) plot.moisture = Math.min(100, plot.moisture + RAIN_SOAK);
    lines.push('Rain fell in the night — every bed drank deep.');
  }

  const { ripened, thirsty } = growOvernight(state);
  if (ripened > 0) lines.push(`${ripened} crop${ripened === 1 ? '' : 's'} ripened and ready to harvest!`);
  if (thirsty > 0) lines.push(`${thirsty} bed${thirsty === 1 ? ' was' : 's were'} too dry to grow. Water today!`);
  if (ripened === 0 && thirsty === 0) lines.push('A quiet night in the garden.');

  // Advance the calendar.
  state.dayOfSeason += 1;
  if (state.dayOfSeason > season.days) {
    if (state.seasonEarned >= SEASON_GOAL && !state.seasonWon[state.seasonIndex]) {
      state.seasonWon[state.seasonIndex] = true;
      lines.push(`${season.name} goal reached — ${state.seasonEarned} coins of harvest!`);
    }
    lines.push(`${season.name} ends. The garden turns to ${SEASONS[(state.seasonIndex + 1) % 4].name}.`);
    state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
    state.dayOfSeason = 1;
    state.seasonEarned = 0;
    if (state.seasonIndex === 0) {
      state.year += 1;
      lines.push(`A new gardening year begins — Year ${state.year}.`);
    }
  }

  // Roll tomorrow's weather from the new season's sky.
  const next = SEASONS[state.seasonIndex];
  state.weather = rng() < next.rainChance ? 'rain' : 'sun';
  lines.push(`Forecast for today: ${state.weather === 'rain' ? 'rain on the way' : next.mood}.`);

  state.summary = lines;
  state.message = `${seasonOf(state)}, Day ${state.dayOfSeason}. ${state.weather === 'rain' ? 'Rain is coming — plant something thirsty!' : 'A fresh morning in the garden.'}`;
  return lines;
}
