// Sunpatch Garden — tuning constants: crops, seasons, prices, layout.
// One job: every number the rest of the game reads lives here, so a balance
// change is a one-line edit and never a hunt through the drawing code.
export const VIEW_W = 1280;
export const VIEW_H = 800;

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const SEASON_COLORS = {
  Spring: { skyTop: '#8fd3ff', skyBot: '#dff6d8', ground: '#7ec850', accent: '#ff8fb3' },
  Summer: { skyTop: '#4fb2ff', skyBot: '#c8f0ff', ground: '#5dbb3a', accent: '#ffd23e' },
  Autumn: { skyTop: '#ffb35c', skyBot: '#ffe9c4', ground: '#b98a3e', accent: '#ff7a3c' },
  Winter: { skyTop: '#a8c4e0', skyBot: '#eef4fb', ground: '#cfe3d8', accent: '#7fb8ff' },
};

// Beds: 3 raised beds, 4 plots each. Plot size and gaps are tuned so the
// garden fills the middle of a 1280x800 frame with room for the side panels.
export const BED_ROWS = 3;
export const BED_COLS = 4;
export const PLOT = 118;
export const PLOT_GAP = 12;
export const BED_GAP = 24;
export const GARDEN_X = 330;
export const GARDEN_Y = 150;

export const START_COINS = 25;
export const SEED_BONUS = 2; // in-season crops sell for 2x
export const WATER_PER_DAY = 0.5; // soil moisture lost each night
export const START_SEEDS = { tomato: 3, carrot: 3, pumpkin: 2, sunflower: 2, strawberry: 3, corn: 2 };

// Coins earned per harvest are the score: the day goal is to beat yesterday.
export const DAY_GOAL_START = 40;
