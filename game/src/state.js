// Sunpatch Garden — garden state and the rules that change it.
// One job: the whole game state in one plain object, plus the pure rule
// functions (plant, water, harvest, buy, sell, next day). Rendering and
// input never mutate state except through these functions.
import { BED_COLS, BED_ROWS, DAYS_PER_SEASON, SEASONS, START_COINS, START_SEEDS, WATER_PER_DAY } from './config.js';
import { CROPS as CROP_DEFS } from './crops.js';

/** Small deterministic rng (mulberry32) so a seed always stages the same shots. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A fresh garden: empty tilled beds, starter seeds, Spring day 1. */
export function createGarden() {
  const beds = [];
  for (let r = 0; r < BED_ROWS; r += 1) {
    const row = [];
    for (let c = 0; c < BED_COLS; c += 1) row.push({ crop: null, growth: 0, water: 0 });
    beds.push(row);
  }
  return {
    beds,
    seeds: { ...START_SEEDS },
    harvest: { tomato: 0, carrot: 0, pumpkin: 0, sunflower: 0, strawberry: 0, corn: 0 },
    coins: START_COINS,
    day: 1,
    seasonIdx: 0,
    earnedToday: 0,
    dayGoal: 40,
    gardener: { x: 640, y: 648, tool: 'can', seed: 'tomato', facing: 1 },
    toast: '',
    toastUntil: 0,
    waterAnim: null, // {x, y, until} while droplets fall
    started: false,
    over: false,
    totalHarvested: 0,
    totalEarned: 0,
  };
}

export function seasonName(garden) { return SEASONS[garden.seasonIdx]; }
export function seasonOf(cropId) { return CROP_DEFS[cropId].season; }
export function isInSeason(garden, cropId) { return seasonOf(cropId) === seasonName(garden); }
export function sellPrice(garden, cropId) {
  return CROP_DEFS[cropId].sellPrice * (isInSeason(garden, cropId) ? 2 : 1);
}

export function say(garden, text, now) {
  garden.toast = text;
  garden.toastUntil = now + 2600;
}

/** Plant the gardener's selected seed in an empty plot. Returns true on success. */
export function plantSeed(garden, row, col, now) {
  const plot = garden.beds[row][col];
  const seed = garden.gardener.seed;
  if (plot.crop) { say(garden, 'Already planted here!', now); return false; }
  if (garden.seeds[seed] <= 0) { say(garden, `No ${CROP_DEFS[seed].name} seeds — buy more (B)!`, now); return false; }
  garden.seeds[seed] -= 1;
  plot.crop = seed;
  plot.growth = 0;
  plot.water = 0.25;
  say(garden, `${CROP_DEFS[seed].name} planted — water it!`, now);
  return true;
}

/** Water a planted plot: soil moisture fills, droplets animate. */
export function waterPlot(garden, row, col, now) {
  const plot = garden.beds[row][col];
  if (!plot.crop) { say(garden, 'Nothing to water — plant a seed first!', now); return false; }
  if (plot.water >= 1) { say(garden, 'Soil is soaked already.', now); return false; }
  plot.water = 1;
  garden.waterAnim = { row, col, until: now + 900 };
  return true;
}

/** Harvest a ready crop into the harvest basket. Returns coins value or 0. */
export function harvestPlot(garden, row, col, now) {
  const plot = garden.beds[row][col];
  if (!plot.crop || plot.growth < 1) { say(garden, 'Not ready yet — keep watering!', now); return 0; }
  const crop = plot.crop;
  garden.harvest[crop] += 1;
  garden.totalHarvested += 1;
  plot.crop = null; plot.growth = 0; plot.water = 0;
  say(garden, `Harvested a ${CROP_DEFS[crop].name}! Sell it at the stall.`, now);
  return 1;
}

/** Buy one seed of `cropId` if the gardener can afford it. */
export function buySeed(garden, cropId, now) {
  const price = CROP_DEFS[cropId].seedPrice;
  if (garden.coins < price) { say(garden, `Need ${price} coins for ${CROP_DEFS[cropId].name} seeds.`, now); return false; }
  garden.coins -= price;
  garden.seeds[cropId] += 1;
  say(garden, `Bought ${CROP_DEFS[cropId].name} seeds (${price} coins).`, now);
  return true;
}

/** Sell the whole harvest basket at the market stall. */
export function sellHarvest(garden, now) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(garden.harvest)) {
    if (garden.harvest[id] > 0) {
      total += garden.harvest[id] * sellPrice(garden, id);
      count += garden.harvest[id];
      garden.harvest[id] = 0;
    }
  }
  if (count === 0) { say(garden, 'Basket is empty — harvest something first!', now); return 0; }
  garden.coins += total;
  garden.earnedToday += total;
  garden.totalEarned += total;
  say(garden, `Sold ${count} crops for ${total} coins!`, now);
  return total;
}

/** End the day: watered crops grow, soil dries, the season may turn. */
export function nextDay(garden, now) {
  for (const row of garden.beds) {
    for (const plot of row) {
      if (!plot.crop) continue;
      if (plot.water > 0) {
        const speed = isInSeason(garden, plot.crop) ? 1.5 : 1;
        plot.growth = Math.min(1, plot.growth + (speed / CROP_DEFS[plot.crop].growDays));
      }
      plot.water = Math.max(0, plot.water - WATER_PER_DAY);
    }
  }
  garden.day += 1;
  if (garden.day > DAYS_PER_SEASON) {
    garden.day = 1;
    garden.seasonIdx = (garden.seasonIdx + 1) % SEASONS.length;
    if (garden.seasonIdx === 0) garden.over = true; // a full year is a complete run
  }
  garden.dayGoal = 40 + (garden.seasonIdx * DAYS_PER_SEASON + garden.day - 1) * 4;
  garden.earnedToday = 0;
  say(garden, `Day ${garden.day} of ${seasonName(garden)} — the garden grows!`, now);
}

export function totalSeeds(garden) {
  return Object.values(garden.seeds).reduce((a, b) => a + b, 0);
}
export function totalHarvest(garden) {
  return Object.values(garden.harvest).reduce((a, b) => a + b, 0);
}
