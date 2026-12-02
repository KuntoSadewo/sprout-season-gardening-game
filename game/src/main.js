// Sprout & Season — the boot: build the garden, wire the player's hands,
// stage a screenshot scene when the page is opened with ?shot=<name>,
// and keep the garden swaying with a gentle animation loop.

import { attachInput } from './input.js';
import { makeRng } from './random.js';
import { drawGame } from './render.js';
import { applyShotScene } from './shots.js';
import { createGame } from './state.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '20261202');
const rng = makeRng(Number.isFinite(seed) ? seed : 1);

const state = createGame();
if (params.get('shot')) applyShotScene(state, params.get('shot'));

const canvas = document.getElementById('game');
attachInput(canvas, state, rng);

const ctx = canvas.getContext('2d');
function frame(t) {
  drawGame(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
