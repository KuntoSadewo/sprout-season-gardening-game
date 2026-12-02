// Sprout & Season — everything the player sees: the beds and their crops
// at every stage, the gardener with the tool in hand, the seed satchel and
// harvest basket, and the season calendar across the top. This file only
// reads the state; input.js hit-tests the same layout exported below.

import { CROPS, PLOT_COLS, PLOT_ROWS, SEASONS, SEASON_GOAL } from './config.js';
import { basketValue, sellPriceNow } from './economy.js';
import { isThirsty, stageOf } from './garden.js';
import { dayLabel, seasonOf } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

const GARDEN_X = 24;
const GARDEN_Y = 128;
const PLOT_W = 118;
const PLOT_H = 104;
const PLOT_GAP = 12;
const PANEL_X = 820;
const PANEL_W = 436;

// ---- layout: the one geometry both drawing and clicking use ----

export function plotRect(index) {
  const col = index % PLOT_COLS;
  const row = Math.floor(index / PLOT_COLS);
  return {
    x: GARDEN_X + col * (PLOT_W + PLOT_GAP),
    y: GARDEN_Y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function toolRect(tool) {
  const i = ['plant', 'water', 'harvest'].indexOf(tool);
  return { x: PANEL_X + i * 148, y: 128, w: 140, h: 42 };
}

export function cropRowRect(cropIndex) {
  return { x: PANEL_X, y: 216 + cropIndex * 52, w: PANEL_W, h: 46 };
}

export function buyRect(cropIndex) {
  const row = cropRowRect(cropIndex);
  return { x: row.x + row.w - 86, y: row.y + 8, w: 78, h: 30 };
}

export function sellRect() {
  return { x: PANEL_X, y: 560, w: 200, h: 40 };
}

export function endDayRect() {
  return { x: PANEL_X + 212, y: 560, w: 224, h: 40 };
}

export function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

// ---- small drawing helpers ----

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function lerpColor(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const mix = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${mix[0]},${mix[1]},${mix[2]})`;
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

// ---- the pieces of the scene ----

function drawHeader(ctx, state) {
  ctx.fillStyle = '#2e5339';
  ctx.fillRect(0, 0, VIEW_W, 62);
  text(ctx, 'SPROUT & SEASON', 24, 24, 'bold 24px system-ui, sans-serif', '#ffe9a8');
  text(ctx, 'a little garden, four seasons long', 24, 48, '13px system-ui, sans-serif', '#bcd8b0');
  text(ctx, dayLabel(state), 640, 24, 'bold 21px system-ui, sans-serif', '#ffffff', 'center');
  text(ctx, state.weather === 'rain' ? 'Rain is forecast tonight' : `${SEASONS[state.seasonIndex].mood}`, 640, 48, '13px system-ui, sans-serif', '#bcd8b0', 'center');
  // coin purse
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.arc(1052, 31, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6410';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 1052, 32);
  text(ctx, `${state.coins} coins`, 1072, 24, 'bold 19px system-ui, sans-serif', '#ffffff');
  text(ctx, `earned ${state.totalEarned} in all`, 1072, 48, '13px system-ui, sans-serif', '#bcd8b0');
}

function drawCalendar(ctx, state) {
  const y = 70;
  const boxW = 300;
  SEASONS.forEach((season, i) => {
    const x = 24 + i * (boxW + 14);
    const current = i === state.seasonIndex;
    ctx.fillStyle = current ? '#ffffff' : 'rgba(255,255,255,0.55)';
    roundRect(ctx, x, y, boxW, 46, 8);
    ctx.fill();
    if (current) {
      ctx.strokeStyle = '#2e5339';
      ctx.lineWidth = 3;
      roundRect(ctx, x, y, boxW, 46, 8);
      ctx.stroke();
    }
    text(ctx, season.name + (state.seasonWon[i] ? ' — goal met!' : ''), x + 12, y + 15, 'bold 14px system-ui, sans-serif', '#2e5339');
    for (let d = 0; d < season.days; d += 1) {
      const px = x + 14 + d * 20;
      ctx.beginPath();
      ctx.arc(px, y + 34, 6, 0, Math.PI * 2);
      const done = i < state.seasonIndex || (current && d < state.dayOfSeason - 1);
      const today = current && d === state.dayOfSeason - 1;
      ctx.fillStyle = today ? '#e2483d' : done ? '#2e5339' : '#c9d4c2';
      ctx.fill();
    }
    if (current) {
      text(ctx, `goal ${Math.min(state.seasonEarned, SEASON_GOAL)}/${SEASON_GOAL}`, x + boxW - 10, y + 34, '12px system-ui, sans-serif', '#5a6e52', 'right');
    }
  });
}

function drawCrop(ctx, plot, cx, cy, t, bedIndex) {
  const crop = CROPS[plot.crop];
  const stage = stageOf(plot);
  const sway = Math.sin(t / 600 + bedIndex * 1.7) * 2;
  ctx.lineCap = 'round';
  if (stage === 'seed') {
    ctx.fillStyle = crop.accent;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, cy + 16, 5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 'sprout' ? 20 : stage === 'young' ? 36 : stage === 'bloom' ? 50 : 56;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 20);
  ctx.quadraticCurveTo(cx + sway, cy + 20 - height / 2, cx + sway * 1.6, cy + 20 - height);
  ctx.stroke();
  // leaves
  ctx.fillStyle = crop.leaf;
  const leafPairs = stage === 'sprout' ? 1 : stage === 'young' ? 2 : 3;
  for (let i = 0; i < leafPairs; i += 1) {
    const ly = cy + 14 - i * (height / (leafPairs + 1));
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + sway + side * 10, ly, 10, 4.6, side * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const topX = cx + sway * 1.6;
  const topY = cy + 20 - height;
  if (stage === 'bloom') {
    ctx.fillStyle = crop.accent;
    for (const [dx, dy] of [[-8, 2], [7, -3], [0, 8]]) {
      ctx.beginPath();
      ctx.arc(topX + dx, topY + dy, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (stage === 'ripe') {
    if (crop.id === 'goldengrain') {
      ctx.strokeStyle = crop.fruit;
      ctx.lineWidth = 3;
      for (const dx of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx * 0.4, cy + 20);
        ctx.lineTo(cx + dx + sway, topY - 6);
        ctx.stroke();
        ctx.fillStyle = crop.fruit;
        for (let g = 0; g < 4; g += 1) {
          ctx.beginPath();
          ctx.ellipse(cx + dx + sway, topY - 4 + g * 6, 3.4, 5.4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      for (const [dx, dy, r] of [[-13, 6, 9], [11, 0, 10], [0, 14, 8]]) {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath();
        ctx.arc(topX + dx, topY + dy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.beginPath();
        ctx.arc(topX + dx - r * 0.3, topY + dy - r * 0.3, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawBed(ctx, state, index, t) {
  const rect = plotRect(index);
  const plot = state.plots[index];
  const soil = lerpColor('#c49a63', '#6e4a2c', plot.moisture / 100);
  ctx.fillStyle = soil;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6a42';
  ctx.lineWidth = 3;
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.stroke();
  // tilled rows
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 2;
  for (const dy of [26, 50, 74]) {
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, rect.y + dy);
    ctx.lineTo(rect.x + rect.w - 10, rect.y + dy);
    ctx.stroke();
  }
  if (plot.crop >= 0) {
    drawCrop(ctx, plot, rect.x + rect.w / 2, rect.y + rect.h / 2 - 6, t, index);
    // moisture bar
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(rect.x + 10, rect.y + rect.h - 12, rect.w - 20, 5);
    ctx.fillStyle = '#4aa3e0';
    ctx.fillRect(rect.x + 10, rect.y + rect.h - 12, (rect.w - 20) * (plot.moisture / 100), 5);
    if (isThirsty(plot)) {
      text(ctx, 'thirsty!', rect.x + rect.w - 8, rect.y + 14, 'bold 12px system-ui, sans-serif', '#ffe1a8', 'right');
    }
    if (stageOf(plot) === 'ripe') {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 2.4;
      roundRect(ctx, rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, 8);
      ctx.stroke();
      text(ctx, 'RIPE', rect.x + 10, rect.y + 14, 'bold 12px system-ui, sans-serif', '#ffd94d');
      // two slow sparkles over the fruit, so a ripe bed catches the eye
      ctx.fillStyle = '#fff3b0';
      for (const k of [0, 1]) {
        const sx = rect.x + rect.w / 2 + Math.sin(t / 500 + index * 2 + k * 2.4) * 22;
        const sy = rect.y + 26 + ((t / 14 + index * 17 + k * 31) % 40);
        ctx.beginPath();
        ctx.arc(sx, sy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    text(ctx, 'empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2, '13px system-ui, sans-serif', 'rgba(255,255,255,0.65)', 'center');
  }
}

function drawFarmer(ctx, state, t) {
  const bed = plotRect(state.farmerBed);
  const x = Math.min(bed.x + bed.w + 26, GARDEN_X + PLOT_COLS * (PLOT_W + PLOT_GAP) - 6);
  const y = bed.y + 30;
  const bob = Math.sin(t / 400) * 1.6;
  // legs and body
  ctx.strokeStyle = '#4a3b2c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 44);
  ctx.lineTo(x - 6, y + 62);
  ctx.moveTo(x + 6, y + 44);
  ctx.lineTo(x + 6, y + 62);
  ctx.stroke();
  ctx.fillStyle = '#3f7d4e';
  roundRect(ctx, x - 13, y + 14 + bob, 26, 32, 7);
  ctx.fill();
  // head and straw hat
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(x, y + 4 + bob, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c860';
  ctx.beginPath();
  ctx.ellipse(x, y - 3 + bob, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 6 + bob, 8, Math.PI, 0);
  ctx.fill();
  // the tool in hand
  const handX = x + 18;
  const handY = y + 26 + bob;
  if (state.tool === 'water') {
    // a big watering can, tilted, with droplets falling from its spout
    ctx.save();
    ctx.translate(handX, handY);
    ctx.rotate(0.5);
    ctx.fillStyle = '#3f8fd2';
    roundRect(ctx, -6, -12, 30, 24, 5);
    ctx.fill();
    ctx.strokeStyle = '#3f8fd2';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(20, 4);
    ctx.lineTo(36, 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(9, -14, 9, Math.PI, 0);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#7cc4ff';
    for (let i = 0; i < 5; i += 1) {
      const dx = handX + 34 + Math.sin(t / 90 + i * 2.1) * 4;
      const dy = handY + 22 + ((t / 6 + i * 13) % 26);
      ctx.beginPath();
      ctx.ellipse(dx, dy, 2.4, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (state.tool === 'plant') {
    ctx.fillStyle = '#b08954';
    roundRect(ctx, handX - 4, handY - 12, 22, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#e2483d';
    ctx.beginPath();
    ctx.arc(handX + 7, handY + 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handX + 6, handY + 2, 11, 0.4, Math.PI - 0.4);
    ctx.stroke();
    ctx.fillStyle = '#d9a441';
    roundRect(ctx, handX - 6, handY + 4, 26, 12, 4);
    ctx.fill();
  }
}

function drawPanel(ctx, state) {
  ctx.fillStyle = 'rgba(255,252,240,0.94)';
  roundRect(ctx, PANEL_X - 12, 116, PANEL_W + 24, 500, 12);
  ctx.fill();
  // tools
  for (const tool of ['plant', 'water', 'harvest']) {
    const r = toolRect(tool);
    ctx.fillStyle = state.tool === tool ? '#2e5339' : '#dfe8d2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    const label = tool === 'plant' ? 'Plant (1-5)' : tool === 'water' ? 'Water (W)' : 'Harvest (H)';
    text(ctx, label, r.x + r.w / 2, r.y + r.h / 2, 'bold 14px system-ui, sans-serif', state.tool === tool ? '#ffffff' : '#2e5339', 'center');
  }
  text(ctx, 'SEED SATCHEL — click a crop, then a bed', PANEL_X, 196, 'bold 13px system-ui, sans-serif', '#5a6e52');
  CROPS.forEach((crop, i) => {
    const r = cropRowRect(i);
    ctx.fillStyle = state.selectedCrop === i && state.tool === 'plant' ? '#ffe9a8' : '#f4efe0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(r.x + 20, r.y + r.h / 2, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, r.x + 38, r.y + 15, 'bold 14px system-ui, sans-serif', '#2e2a20');
    text(ctx, `${crop.days}d · loves ${crop.loves} · sells ${crop.sellPrice}`, r.x + 38, r.y + 33, '11.5px system-ui, sans-serif', '#6b6250');
    text(ctx, `x${state.seeds[i]}`, r.x + r.w - 100, r.y + r.h / 2, 'bold 16px system-ui, sans-serif', '#2e5339', 'right');
    const b = buyRect(i);
    ctx.fillStyle = state.coins >= crop.seedPrice ? '#c98f2d' : '#cbbfa5';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    text(ctx, `Buy ${crop.seedPrice}c`, b.x + b.w / 2, b.y + b.h / 2, 'bold 12px system-ui, sans-serif', '#ffffff', 'center');
  });
  // harvest basket
  text(ctx, 'HARVEST BASKET', PANEL_X, 492, 'bold 13px system-ui, sans-serif', '#5a6e52');
  const basketLine = CROPS.map((crop, i) => (state.harvest[i] > 0 ? `${crop.name} x${state.harvest[i]}` : null)).filter(Boolean);
  text(ctx, basketLine.length > 0 ? basketLine.join(' · ') : 'Nothing picked yet — ripe crops land here.', PANEL_X, 514, '13px system-ui, sans-serif', '#2e2a20');
  const s = sellRect();
  ctx.fillStyle = '#2e5339';
  roundRect(ctx, s.x, s.y, s.w, s.h, 8);
  ctx.fill();
  text(ctx, `Sell basket (${basketValue(state)}c)`, s.x + s.w / 2, s.y + s.h / 2, 'bold 14px system-ui, sans-serif', '#ffffff', 'center');
  const e = endDayRect();
  ctx.fillStyle = '#7a4b8f';
  roundRect(ctx, e.x, e.y, e.w, e.h, 8);
  ctx.fill();
  text(ctx, 'End Day >>', e.x + e.w / 2, e.y + e.h / 2, 'bold 15px system-ui, sans-serif', '#ffffff', 'center');
  text(ctx, `Season bonus: a crop sells +50% in the season it loves.`, PANEL_X, 628, '12px system-ui, sans-serif', '#6b6250');
}

function drawSummary(ctx, state) {
  ctx.fillStyle = 'rgba(20,26,40,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fdf6df';
  roundRect(ctx, 340, 210, 600, 300, 14);
  ctx.fill();
  text(ctx, 'Night report', 640, 252, 'bold 26px system-ui, sans-serif', '#2e5339', 'center');
  state.summary.forEach((line, i) => {
    text(ctx, line, 640, 300 + i * 34, '16.5px system-ui, sans-serif', '#2e2a20', 'center');
  });
  text(ctx, 'Click anywhere for the new day', 640, 472, 'italic 14px system-ui, sans-serif', '#5a6e52', 'center');
}

export function drawGame(ctx, state, t) {
  const season = SEASONS[state.seasonIndex];
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 62, VIEW_W, 4);
  drawHeader(ctx, state);
  drawCalendar(ctx, state);
  for (let i = 0; i < state.plots.length; i += 1) drawBed(ctx, state, i, t);
  drawFarmer(ctx, state, t);
  drawPanel(ctx, state);
  // the gardener's running commentary
  ctx.fillStyle = 'rgba(255,252,240,0.92)';
  roundRect(ctx, GARDEN_X, 592, PLOT_COLS * (PLOT_W + PLOT_GAP) - PLOT_GAP, 34, 8);
  ctx.fill();
  text(ctx, state.message, GARDEN_X + 14, 609, '14.5px system-ui, sans-serif', '#2e2a20');
  text(ctx, 'Keys: 1-5 pick a seed · W water · H harvest · B buy selected seed · S sell basket · Enter end the day', GARDEN_X, 648, '13px system-ui, sans-serif', 'rgba(30,40,25,0.75)');
  text(ctx, `It is ${seasonOf(state)} of Year ${state.year}. Water and soil carry between days — a wet bed tonight is a growing crop tomorrow.`, GARDEN_X, 676, '13px system-ui, sans-serif', 'rgba(30,40,25,0.75)');
  if (state.summary) drawSummary(ctx, state);
}
