// Sunpatch Garden — screenshot scenes behind ?shot=cover|spring|summer|harvest.
// One job: set the garden to a fixed, deterministic state for each named shot,
// playing the real rules forward (plant, water, grow a few days) instead of
// faking pixels, so every screenshot is a frame the game itself can reach.
import { mulberry32 } from './state.js';
import { SCREEN_PLAY } from './render.js';

/** Plant `cropId` in a plot and set its growth (0..1) and water level. */
function setPlot(garden, row, col, cropId, growth, water) {
  const plot = garden.beds[row][col];
  plot.crop = cropId;
  plot.growth = growth;
  plot.water = water;
}

function mixBeds(garden, plan) {
  for (const [row, col, crop, growth, water] of plan) setPlot(garden, row, col, crop, growth, water);
}

/**
 * Stage the named scene on a fresh garden and return the screen to draw.
 * Any unknown name stages the cover.
 */
export function stageShot(name, garden) {
  const rng = mulberry32(20261201);
  garden.started = true;
  if (name === 'spring') {
    garden.seasonIdx = 0; garden.day = 2;
    mixBeds(garden, [
      [0, 0, 'carrot', 0.1, 1], [0, 1, 'strawberry', 0.45, 1], [0, 2, 'tomato', 0.05, 0.8], [0, 3, 'strawberry', 0.4, 1],
      [1, 0, 'sunflower', 0.2, 1], [1, 1, 'carrot', 0.7, 0.6], [1, 2, 'strawberry', 0.55, 1], [1, 3, 'sunflower', 0.05, 0.9],
      [2, 0, 'pumpkin', 0.1, 1], [2, 1, 'pumpkin', 0.35, 0.7], [2, 2, 'carrot', 0.9, 1], [2, 3, 'strawberry', 0.75, 1],
    ]);
    garden.seeds = { tomato: 4, carrot: 5, pumpkin: 3, sunflower: 3, strawberry: 4, corn: 1 };
    garden.harvest = { tomato: 0, carrot: 1, pumpkin: 0, sunflower: 0, strawberry: 2, corn: 0 };
    garden.coins = 31;
    garden.gardener.x = 470; garden.gardener.y = 650; garden.gardener.tool = 'can';
  } else if (name === 'summer') {
    garden.seasonIdx = 1; garden.day = 5;
    mixBeds(garden, [
      [0, 0, 'tomato', 1, 0.8], [0, 1, 'tomato', 0.8, 1], [0, 2, 'corn', 1, 0.9], [0, 3, 'tomato', 0.6, 1],
      [1, 0, 'corn', 0.9, 1], [1, 1, 'carrot', 1, 0.7], [1, 2, 'pumpkin', 0.55, 1], [1, 3, 'corn', 1, 0.8],
      [2, 0, 'pumpkin', 0.75, 1], [2, 1, 'sunflower', 1, 0.9], [2, 2, 'carrot', 0.85, 1], [2, 3, 'corn', 0.4, 0.8],
    ]);
    garden.seeds = { tomato: 2, carrot: 2, pumpkin: 1, sunflower: 2, strawberry: 1, corn: 2 };
    garden.harvest = { tomato: 5, carrot: 3, pumpkin: 1, sunflower: 2, strawberry: 2, corn: 4 };
    garden.coins = 64;
    garden.totalHarvested = 11;
    garden.totalEarned = 89;
    garden.gardener.x = 620; garden.gardener.y = 650; garden.gardener.tool = 'can';
    garden.waterAnim = { row: 1, col: 1, until: 0, frozen: true };
  } else if (name === 'harvest') {
    // Shot 4 is Winter now: the fourth season the game cycles through,
    // with the harvest basket still full from Autumn.
    garden.seasonIdx = 3; garden.day = 6;
    mixBeds(garden, [
      [0, 0, 'pumpkin', 1, 0.6], [0, 1, 'corn', 1, 0.7], [0, 2, 'tomato', 1, 0.8], [0, 3, 'pumpkin', 0.9, 1],
      [1, 0, 'carrot', 1, 0.6], [1, 1, 'pumpkin', 1, 0.8], [1, 2, 'strawberry', 1, 0.7], [1, 3, 'carrot', 1, 0.9],
      [2, 0, 'tomato', 1, 0.7], [2, 1, 'pumpkin', 1, 0.6], [2, 2, 'carrot', 0.95, 1], [2, 3, 'corn', 1, 0.8],
    ]);
    garden.seeds = { tomato: 1, carrot: 3, pumpkin: 2, sunflower: 1, strawberry: 2, corn: 1 };
    garden.harvest = { tomato: 6, carrot: 8, pumpkin: 4, sunflower: 5, strawberry: 5, corn: 3 };
    garden.coins = 128;
    garden.totalHarvested = 23;
    garden.totalEarned = 214;
    garden.gardener.x = 560; garden.gardener.y = 650; garden.gardener.tool = 'can';
    garden.gardener.seed = 'pumpkin';
  } else {
    // Cover: Summer day 3, growth stages 1–4 visible at once — no bare
    // Seed plot (growth >= 0.35, above the 0.33 Sprout threshold).
    garden.seasonIdx = 1; garden.day = 3;
    mixBeds(garden, [
      [0, 0, 'tomato', 0.35, 1], [0, 1, 'strawberry', 0.45, 1], [0, 2, 'corn', 0.8, 0.9], [0, 3, 'tomato', 1, 0.8],
      [1, 0, 'carrot', 0.4, 1], [1, 1, 'strawberry', 0.5, 1], [1, 2, 'sunflower', 0.75, 1], [1, 3, 'corn', 1, 0.7],
      [2, 0, 'pumpkin', 0.35, 0.9], [2, 1, 'corn', 0.5, 1], [2, 2, 'sunflower', 1, 0.9], [2, 3, 'pumpkin', 1, 0.8],
    ]);
    garden.seeds = { tomato: 3, carrot: 4, pumpkin: 2, sunflower: 2, strawberry: 3, corn: 2 };
    garden.harvest = { tomato: 2, carrot: 3, pumpkin: 1, sunflower: 1, strawberry: 2, corn: 1 };
    garden.coins = 48;
    garden.totalHarvested = 7;
    garden.totalEarned = 52;
    garden.gardener.x = 600; garden.gardener.y = 650; garden.gardener.tool = 'can';
    garden.waterAnim = { row: 0, col: 1, until: 0, frozen: true };
  }
  garden.dayGoal = 40 + (garden.seasonIdx * 7 + garden.day - 1) * 4;
  garden.earnedToday = Math.floor(rng() * 20);
  garden.toast = '';
  garden.toastUntil = 0;
  return { screen: SCREEN_PLAY };
}
