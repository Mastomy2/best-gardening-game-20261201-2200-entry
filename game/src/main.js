// Sunpatch Garden — game loop and player interaction.
// One job: own the frame loop, read input, and call the state rules and the
// renderer. All rules live in state.js; all pixels live in render.js.
import { VIEW_H, VIEW_W } from './config.js';
import { CROP_ORDER } from './crops.js';
import { createInput, endFrame, wasPressed } from './input.js';
import { BUY_BUTTON, NEXT_DAY_BUTTON, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SELL_BUTTON, TOOL_BUTTONS, draw, plotAt } from './render.js';
import { buySeed, createGarden, harvestPlot, nextDay, plantSeed, say, sellHarvest, waterPlot } from './state.js';
import { soundCoin, soundDay, soundHarvest, soundPlant, soundWater, unlockSound } from './sound.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const garden = createGarden();
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
let screen = SCREEN_TITLE;
let staged = null;
if (shot) staged = stageShot(shot, garden);
if (staged) screen = staged.screen;

const SPEED = 260; // gardener walk speed, px per second

function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function useToolOnPlot(row, col, now) {
  const plot = garden.beds[row][col];
  if (garden.gardener.tool === 'seed') {
    if (plantSeed(garden, row, col, now)) soundPlant();
  } else if (plot.crop && plot.growth >= 1) {
    if (harvestPlot(garden, row, col, now)) soundHarvest();
  } else if (plot.crop) {
    if (waterPlot(garden, row, col, now)) soundWater();
  } else {
    say(garden, 'Empty bed — pick a seed (1–4) and plant it!', now);
  }
}

function handleClick(now) {
  const click = input.click;
  if (!click) return;
  unlockSound();
  if (screen === SCREEN_TITLE) { garden.started = true; screen = SCREEN_PLAY; return; }
  if (screen === SCREEN_OVER) return;
  // Toolbar buttons first.
  for (const btn of TOOL_BUTTONS) {
    if (!inRect(click.x, click.y, btn)) continue;
    if (btn.id === 'can') { garden.gardener.tool = 'can'; say(garden, 'Watering can ready — click a plant to water it.', now); }
    else { garden.gardener.tool = 'seed'; garden.gardener.seed = btn.id.slice(5); say(garden, `Planting ${garden.gardener.seed} — click an empty bed.`, now); }
    return;
  }
  if (inRect(click.x, click.y, SELL_BUTTON)) { if (sellHarvest(garden, now)) soundCoin(); return; }
  if (inRect(click.x, click.y, NEXT_DAY_BUTTON)) { nextDay(garden, now); soundDay(); return; }
  if (inRect(click.x, click.y, BUY_BUTTON)) { if (buySeed(garden, garden.gardener.seed, now)) soundCoin(); return; }
  // Inventory seed rows select that seed.
  if (click.x >= 28 && click.x <= 288 && click.y >= 128 && click.y < 128 + 4 * 52) {
    const idx = Math.floor((click.y - 128) / 52);
    garden.gardener.tool = 'seed';
    garden.gardener.seed = CROP_ORDER[idx];
    return;
  }
  // A plot click: walk the gardener beside it, then use the current tool.
  const plot = plotAt(click.x, click.y);
  if (plot) {
    garden.gardener.x = Math.min(820, Math.max(360, click.x));
    garden.gardener.y = 648;
    garden.gardener.facing = click.x >= garden.gardener.x ? 1 : -1;
    useToolOnPlot(plot.row, plot.col, now);
  }
}

function handleKeys(now) {
  if (screen === SCREEN_TITLE) {
    if (input.pressed.size > 0) { garden.started = true; screen = SCREEN_PLAY; }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (wasPressed(input, 'r')) {
      const fresh = createGarden();
      Object.assign(garden, fresh);
      screen = SCREEN_PLAY;
    }
    return;
  }
  if (wasPressed(input, 'w')) garden.gardener.tool = 'can';
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (wasPressed(input, String(i + 1))) { garden.gardener.tool = 'seed'; garden.gardener.seed = CROP_ORDER[i]; }
  }
  if (wasPressed(input, 'b')) { if (buySeed(garden, garden.gardener.seed, now)) soundCoin(); }
  if (wasPressed(input, 's')) { if (sellHarvest(garden, now)) soundCoin(); }
  if (wasPressed(input, 'n')) { nextDay(garden, now); soundDay(); }
  if (wasPressed(input, 'e')) {
    // Harvest the ready plot nearest the gardener.
    let best = null;
    let bestDist = Infinity;
    for (let r = 0; r < garden.beds.length; r += 1) {
      for (let c = 0; c < garden.beds[r].length; c += 1) {
        const plot = garden.beds[r][c];
        if (!plot.crop || plot.growth < 1) continue;
        const d = Math.abs(560 + c * 130 - garden.gardener.x) + Math.abs(r) * 40;
        if (d < bestDist) { bestDist = d; best = { row: r, col: c }; }
      }
    }
    if (best && harvestPlot(garden, best.row, best.col, now)) soundHarvest();
    else say(garden, 'No ripe crop near you — walk to a READY! bed.', now);
  }
  if (wasPressed(input, ' ')) {
    const plot = plotAt(input.hover.x, input.hover.y);
    if (plot) useToolOnPlot(plot.row, plot.col, now);
  }
}

function moveGardener(dt) {
  // Arrow keys (and A/D) walk; W/S are reserved for the can and selling.
  const g = garden.gardener;
  let dx = 0, dy = 0;
  if (input.keys.has('arrowleft') || input.keys.has('a')) dx -= 1;
  if (input.keys.has('arrowright') || input.keys.has('d')) dx += 1;
  if (input.keys.has('arrowup')) dy -= 1;
  if (input.keys.has('arrowdown')) dy += 1;
  if (dx !== 0 || dy !== 0) {
    g.x = Math.min(830, Math.max(350, g.x + dx * SPEED * dt));
    g.y = Math.min(690, Math.max(570, g.y + dy * SPEED * dt));
    if (dx !== 0) g.facing = dx > 0 ? 1 : -1;
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleClick(now);
  handleKeys(now);
  if (screen === SCREEN_PLAY) moveGardener(dt);
  if (garden.over) screen = SCREEN_OVER;
  draw(ctx, garden, input, now, screen);
  endFrame(input);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
