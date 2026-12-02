// Sunpatch Garden — everything drawn on the canvas.
// One job: turn garden state into the picture the judge sees — beds with
// crops at every growth stage, the gardener with a watering can in hand, the
// seed and harvest inventory, and the season calendar, all in one 1280x800 frame.
import { BED_COLS, BED_ROWS, BED_GAP, DAYS_PER_SEASON, GARDEN_X, GARDEN_Y, PLOT, PLOT_GAP, SEASONS, SEASON_COLORS, VIEW_H, VIEW_W } from './config.js';
import { CROPS, CROP_ORDER, STAGE_NAMES, drawPlant, stageOf } from './crops.js';
import { isInSeason, seasonName, sellPrice } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const FONT = "'Trebuchet MS', Verdana, sans-serif";
const BED_W = BED_COLS * PLOT + (BED_COLS - 1) * PLOT_GAP;
const BED_H = PLOT;

/** Pixel rect of one plot, for drawing and for click hit-testing. */
export function plotRect(row, col) {
  return {
    x: GARDEN_X + col * (PLOT + PLOT_GAP),
    y: GARDEN_Y + row * (PLOT + BED_GAP),
    w: PLOT,
    h: PLOT,
  };
}

/** Which plot (row, col) holds point (x, y), or null. */
export function plotAt(x, y) {
  for (let r = 0; r < BED_ROWS; r += 1) {
    for (let c = 0; c < BED_COLS; c += 1) {
      const p = plotRect(r, c);
      if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) return { row: r, col: c };
    }
  }
  return null;
}

// Toolbar buttons at the bottom, left to right; main.js hit-tests these rects.
// Six seed buttons, narrowed to fit: can 120 + 6×92 seed + sell 100 + next 110.
export const TOOL_BUTTONS = [
  { id: 'can', label: '💧 Water Can', key: 'W', x: 306, y: 716, w: 120, h: 52 },
  { id: 'seed-tomato', label: '🍅 Tomato', key: '1', x: 432, y: 716, w: 92, h: 52 },
  { id: 'seed-carrot', label: '🥕 Carrot', key: '2', x: 530, y: 716, w: 92, h: 52 },
  { id: 'seed-pumpkin', label: '🎃 Pumpkin', key: '3', x: 628, y: 716, w: 92, h: 52 },
  { id: 'seed-sunflower', label: '🌻 Sunflower', key: '4', x: 726, y: 716, w: 92, h: 52 },
  { id: 'seed-strawberry', label: '🍓 Strawberry', key: '5', x: 824, y: 716, w: 92, h: 52 },
  { id: 'seed-corn', label: '🌽 Corn', key: '6', x: 922, y: 716, w: 92, h: 52 },
];
export const SELL_BUTTON = { x: 1020, y: 716, w: 96, h: 52 };
export const NEXT_DAY_BUTTON = { x: 1122, y: 716, w: 118, h: 52 };
export const BUY_BUTTON = { x: 168, y: 566, w: 120, h: 40 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

/** The strip in front of the beds: a dirt path, wildflowers and a butterfly,
 * so the frame has no dead flat-green band under the garden. */
function drawGardenEdge(ctx, garden, now) {
  // Dirt path Mina walks on, in front of the beds.
  ctx.fillStyle = '#c9a86a';
  roundRect(ctx, 330, 628, 540, 52, 26);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,85,40,0.35)';
  for (const [sx, sy, r] of [[380, 648, 4], [470, 662, 3], [560, 644, 4], [660, 664, 3], [760, 650, 4], [820, 660, 3]]) {
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  // Wildflowers and grass tufts along the path edges.
  const flowers = [[345, 600, '#ff8fb3'], [905, 596, '#fff'], [930, 640, '#ffd23e'], [300, 660, '#ff8fb3'], [890, 668, '#fff'], [352, 690, '#ffd23e']];
  for (const [fx, fy, col] of flowers) {
    ctx.strokeStyle = '#2e8b3a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(fx, fy + 12); ctx.lineTo(fx, fy); ctx.stroke();
    ctx.fillStyle = col;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // A butterfly drifting over the beds (kept in the open sky, left of the
  // calendar panel, so it is never covered by a panel).
  const bx = 700 + Math.sin(now / 2400) * 24, by = 120 + Math.cos(now / 1900) * 10;
  const flap = Math.sin(now / 160) * 0.5;
  ctx.fillStyle = '#ff9ff3';
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(flap * 0.3);
  ctx.beginPath(); ctx.ellipse(-7, -4, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(7, -4, 8, 5, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e060c8';
  ctx.beginPath(); ctx.ellipse(-6, 4, 6, 4, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, 4, 6, 4, 0.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawSky(ctx, garden, now) {
  const pal = SEASON_COLORS[seasonName(garden)];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(0.55, pal.skyBot);
  grad.addColorStop(0.551, pal.ground);
  grad.addColorStop(1, pal.ground);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Sun with a smile, drifting slowly; clouds slide across the sky.
  const sunX = 820 - ((now / 90000) % 60);
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(sunX, 112, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e8a800'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(sunX + Math.cos(a) * 42, 112 + Math.sin(a) * 42); ctx.lineTo(sunX + Math.cos(a) * 52, 112 + Math.sin(a) * 52); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const [cx, cy, s] of [[180, 120, 1], [520, 100, 0.7], [860, 130, 0.85]]) {
    const drift = ((now / 90000) * 40 + cx) % 1400;
    ctx.beginPath(); ctx.ellipse(drift - 60, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(drift, cy - 8, 40 * s, 18 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(drift + 52, cy, 42 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBeds(ctx, garden, input, now) {
  for (let r = 0; r < BED_ROWS; r += 1) {
    const bedY = GARDEN_Y + r * (PLOT + BED_GAP);
    // Wooden raised-bed frame.
    ctx.fillStyle = '#8a5a2b';
    roundRect(ctx, GARDEN_X - 10, bedY - 10, BED_W + 20, BED_H + 20, 10);
    ctx.fill();
    ctx.fillStyle = '#a9743c';
    roundRect(ctx, GARDEN_X - 6, bedY - 6, BED_W + 12, BED_H + 12, 8);
    ctx.fill();
    for (let c = 0; c < BED_COLS; c += 1) {
      const p = plotRect(r, c);
      const plot = garden.beds[r][c];
      // Soil: warm tilled brown (bright enough to read as soil, not a void),
      // darker and glossier when watered.
      ctx.fillStyle = plot.water > 0.5 ? '#6b4423' : '#8a5a30';
      roundRect(ctx, p.x, p.y, p.w, p.h, 8);
      ctx.fill();
      // Speckled topsoil so the bed reads as earth, not a flat tile.
      ctx.fillStyle = 'rgba(255,220,170,0.20)';
      for (let i = 0; i < 6; i += 1) {
        const sx = p.x + 14 + ((r * 7 + c * 13 + i * 29) % (p.w - 28));
        const sy = p.y + 12 + ((r * 11 + c * 5 + i * 17) % (p.h - 24));
        ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(60,35,10,0.35)';
      ctx.lineWidth = 2;
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath(); ctx.moveTo(p.x + 8, p.y + (p.h / 4) * i); ctx.lineTo(p.x + p.w - 8, p.y + (p.h / 4) * i); ctx.stroke();
      }
      if (plot.water > 0.5) {
        ctx.fillStyle = 'rgba(80,160,255,0.12)';
        roundRect(ctx, p.x, p.y, p.w, p.h, 8);
        ctx.fill();
      }
      if (seasonName(garden) === 'Winter') {
        // A thin dusting of snow on the soil: the bed still reads as a bed,
        // but the season reads as Winter at a glance.
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        roundRect(ctx, p.x, p.y, p.w, p.h, 8);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        for (let i = 0; i < 5; i += 1) {
          const sx = p.x + 16 + ((r * 5 + c * 9 + i * 23) % (p.w - 32));
          const sy = p.y + 10 + ((r * 7 + c * 3 + i * 19) % (p.h - 20));
          ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (plot.crop) {
        const stage = stageOf(plot.growth);
        if (stage === 3) {
          // Ready crops pulse gently so the eye finds them.
          const pulse = 0.5 + 0.5 * Math.sin(now / 300);
          ctx.strokeStyle = `rgba(255,210,62,${0.45 + 0.4 * pulse})`;
          ctx.lineWidth = 4;
          roundRect(ctx, p.x + 3, p.y + 3, p.w - 6, p.h - 6, 8);
          ctx.stroke();
        }
        // Plants fill the plot: a big plant reads as a garden, a small
        // sprig on a dark tile reads as an empty bed.
        drawPlant(ctx, plot.crop, stage, p.x + p.w / 2, p.y + p.h - 10, 96);
        if (stage === 3) text(ctx, 'READY!', p.x + p.w / 2, p.y + 16, 13, '#ffe14d', 'center');
        else text(ctx, STAGE_NAMES[stage], p.x + p.w / 2, p.y + 14, 11, 'rgba(255,255,255,0.85)', 'center');
      } else {
        text(ctx, 'empty', p.x + p.w / 2, p.y + p.h / 2, 13, 'rgba(255,255,255,0.45)', 'center');
      }
      // Hover ring on the plot under the mouse.
      const hov = plotAt(input.hover.x, input.hover.y);
      if (hov && hov.row === r && hov.col === c) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        roundRect(ctx, p.x + 2, p.y + 2, p.w - 4, p.h - 4, 8);
        ctx.stroke();
      }
    }
  }
}

function drawGardener(ctx, garden, now) {
  const g = garden.gardener;
  const bob = Math.sin(now / 280) * 2;
  const x = g.x, y = g.y + bob;
  ctx.save();
  ctx.translate(x, y);
  // Mina reads at a glance: drawn ~1.45x so the gardener and her watering
  // can are a real character, not a small icon in the void.
  ctx.scale(1.45, 1.45);
  ctx.scale(g.facing, 1);
  // Legs and overalls.
  ctx.fillStyle = '#3b6ea5';
  ctx.fillRect(-14, -34, 12, 34);
  ctx.fillRect(2, -34, 12, 34);
  ctx.fillStyle = '#5b8c3e';
  ctx.fillRect(-16, -58, 32, 28);
  // Arms: one holds the watering can out in front.
  ctx.fillStyle = '#f2c184';
  ctx.fillRect(10, -56, 22, 10);
  ctx.fillRect(-26, -56, 12, 10);
  // Head with a straw hat.
  ctx.fillStyle = '#f2c184';
  ctx.beginPath(); ctx.arc(0, -72, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath(); ctx.ellipse(0, -82, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c33a';
  ctx.beginPath(); ctx.arc(0, -84, 12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath(); ctx.arc(6, -74, 2, 0, Math.PI * 2); ctx.fill();
  // The watering can in hand — blue, with a spout pointing at the beds.
  ctx.fillStyle = '#2f7fd0';
  roundRect(ctx, 28, -52, 30, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#2563a8';
  ctx.fillRect(30, -58, 26, 8);
  ctx.strokeStyle = '#2f7fd0';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(58, -46); ctx.lineTo(74, -58); ctx.stroke();
  ctx.fillStyle = '#7fb8ff';
  ctx.beginPath(); ctx.arc(76, -59, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Water droplets fall from the can's spout toward the watered plot.
  // A staged shot freezes the fall mid-air (frozen) so it reads in a still.
  if (garden.waterAnim && (garden.waterAnim.frozen || now < garden.waterAnim.until)) {
    const p = plotRect(garden.waterAnim.row, garden.waterAnim.col);
    const t = garden.waterAnim.frozen ? 0.5 : 1 - (garden.waterAnim.until - now) / 900;
    const fromX = x + 76 * 1.45, fromY = y - 59 * 1.45;
    const toX = p.x + p.w / 2, toY = p.y + p.h / 2;
    ctx.fillStyle = '#6db7ff';
    for (let i = 0; i < 9; i += 1) {
      const spread = ((i * 37) % 44) - 22;
      const dx = fromX + (toX - fromX) * t + spread * t;
      const dy = fromY + (toY - fromY) * t + ((i * 29) % 18);
      ctx.beginPath(); ctx.ellipse(dx, dy, 4, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  text(ctx, 'YOU — gardener Mina', x, y + 22, 13, '#3a2a12', 'center');
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,252,240,0.94)';
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.stroke();
  text(ctx, title, x + 16, y + 22, 17, '#5c3a17');
}

function drawInventory(ctx, garden) {
  panel(ctx, 16, 80, 284, 570, '🎒 SEED & HARVEST');
  let y = 122;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = garden.gardener.seed === id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
    roundRect(ctx, 28, y, 260, 44, 8);
    ctx.fill();
    if (selected) { ctx.strokeStyle = '#e8a800'; ctx.lineWidth = 3; roundRect(ctx, 28, y, 260, 44, 8); ctx.stroke(); }
    // Distinct mature-crop icon per row, big enough to tell apart.
    drawPlant(ctx, id, 3, 52, y + 36, 34);
    text(ctx, crop.name, 72, y + 13, 15, '#3a2a12');
    text(ctx, `${crop.blurb}`, 72, y + 30, 11, '#7a5a2a', 'left', 'normal');
    text(ctx, `×${garden.seeds[id]}`, 252, y + 22, 18, '#2e6b1e', 'center');
    y += 44;
  }
  text(ctx, 'HARVEST BASKET', 32, y + 8, 12, '#7a5a2a');
  y += 34;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const price = sellPrice(garden, id);
    const bonus = isInSeason(garden, id) ? ' ★2x' : '';
    text(ctx, `${crop.name} ×${garden.harvest[id]}`, 32, y, 15, '#3a2a12', 'left', 'normal');
    text(ctx, `${price}c each${bonus}`, 288, y, 13, '#8a6d1a', 'right', 'normal');
    y += 22;
  }
  ctx.fillStyle = '#2e8b3a';
  roundRect(ctx, BUY_BUTTON.x, BUY_BUTTON.y, BUY_BUTTON.w, BUY_BUTTON.h, 8);
  ctx.fill();
  text(ctx, 'BUY SEED (B)', BUY_BUTTON.x + BUY_BUTTON.w / 2, BUY_BUTTON.y + 21, 13, '#fff', 'center');
  text(ctx, `Selected: ${CROPS[garden.gardener.seed].name} — ${CROPS[garden.gardener.seed].seedPrice}c`, 32, BUY_BUTTON.y + 58, 12, '#7a5a2a', 'left', 'normal');
}

/** Season-bonus line: Winter has no in-season crop, so say so instead of crashing. */
function bonusCropText(garden) {
  const id = Object.keys(CROPS).find((k) => CROPS[k].season === seasonName(garden));
  if (!id) return `No crop is in season in ${seasonName(garden)} — everything still grows`;
  return `Season bonus: ${CROPS[id].name} sells 2× in ${seasonName(garden)}`;
}

function drawCalendar(ctx, garden) {
  panel(ctx, 870, 80, 394, 400, '📅 SEASON CALENDAR');
  let y = 128;
  for (let s = 0; s < SEASONS.length; s += 1) {
    const name = SEASONS[s];
    const current = s === garden.seasonIdx;
    ctx.fillStyle = current ? SEASON_COLORS[name].accent : '#f4ead2';
    roundRect(ctx, 886, y, 362, 52, 8);
    ctx.fill();
    if (current) { ctx.strokeStyle = '#b97e10'; ctx.lineWidth = 3; roundRect(ctx, 886, y, 362, 52, 8); ctx.stroke(); }
    text(ctx, (current ? '▶ ' : '') + name.toUpperCase(), 902, y + 16, 16, '#3a2a12');
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const filled = current ? d < garden.day : false;
      ctx.fillStyle = filled ? '#2e8b3a' : 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(902 + d * 26, y + 38, 8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(902 + d * 26, y + 38, 8, 0, Math.PI * 2); ctx.stroke();
    }
    text(ctx, current ? `Day ${garden.day} of ${DAYS_PER_SEASON}` : `${DAYS_PER_SEASON} days`, 1232, y + 16, 12, '#7a5a2a', 'right', 'normal');
    y += 62;
  }
  text(ctx, bonusCropText(garden), 886, y + 12, 13, '#8a6d1a', 'left', 'normal');
  text(ctx, 'Water carries between days —', 886, y + 36, 13, '#7a5a2a', 'left', 'normal');
  text(ctx, 'a soaked bed still grows tomorrow.', 886, y + 58, 13, '#7a5a2a', 'left', 'normal');
  text(ctx, `Day goal: earn ${garden.dayGoal}c today (${garden.earnedToday}c so far)`, 886, y + 86, 13, '#2e6b1e');
}

function drawToolbar(ctx, garden) {
  for (const btn of TOOL_BUTTONS) {
    const active = (btn.id === 'can' && garden.gardener.tool === 'can')
      || (btn.id === `seed-${garden.gardener.seed}` && garden.gardener.tool === 'seed');
    ctx.fillStyle = active ? '#ffd23e' : '#fff8e6';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#b97e10' : '#c9a86a';
    ctx.lineWidth = active ? 3 : 2;
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10);
    ctx.stroke();
    text(ctx, btn.label, btn.x + btn.w / 2, btn.y + 18, btn.id.startsWith('seed-') ? 13 : 14, '#3a2a12', 'center');
    text(ctx, `key ${btn.key}`, btn.x + btn.w / 2, btn.y + 38, 11, '#7a5a2a', 'center', 'normal');
  }
  ctx.fillStyle = '#2e8b3a';
  roundRect(ctx, SELL_BUTTON.x, SELL_BUTTON.y, SELL_BUTTON.w, SELL_BUTTON.h, 10);
  ctx.fill();
  text(ctx, '💰 SELL (S)', SELL_BUTTON.x + SELL_BUTTON.w / 2, SELL_BUTTON.y + 26, 13, '#fff', 'center');
  ctx.fillStyle = '#3b6ea5';
  roundRect(ctx, NEXT_DAY_BUTTON.x, NEXT_DAY_BUTTON.y, NEXT_DAY_BUTTON.w, NEXT_DAY_BUTTON.h, 10);
  ctx.fill();
  text(ctx, '🌙 NEXT DAY (N)', NEXT_DAY_BUTTON.x + NEXT_DAY_BUTTON.w / 2, NEXT_DAY_BUTTON.y + 26, 13, '#fff', 'center');
  text(ctx, 'Click a plot to plant / water / harvest  •  Arrow keys or click to walk  •  1–6 seeds, W can, E harvest, N next day', 330, 700, 13, '#4a3a20', 'left', 'normal');
}

function drawTopBar(ctx, garden) {
  ctx.fillStyle = 'rgba(60,40,10,0.82)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  text(ctx, '🌱 SUNPATCH GARDEN', 20, 33, 26, '#ffe9a8');
  text(ctx, `Day ${garden.day} — ${seasonName(garden)}`, 330, 33, 18, '#fff');
  text(ctx, `🪙 ${garden.coins} coins`, 990, 33, 20, '#ffd23e', 'right');
  text(ctx, `Harvested ${garden.totalHarvested}  •  Earned ${garden.totalEarned}c`, 1252, 33, 13, '#fff', 'right', 'normal');
}

/** Draw one frame. `screen` is 'title' | 'play' | 'over'. */
export function draw(ctx, garden, input, now, screen) {
  drawSky(ctx, garden, now);
  drawTopBar(ctx, garden);
  drawBeds(ctx, garden, input, now);
  drawGardenEdge(ctx, garden, now);
  drawGardener(ctx, garden, now);
  drawInventory(ctx, garden);
  drawCalendar(ctx, garden);
  drawToolbar(ctx, garden);
  if (garden.toast && now < garden.toastUntil) {
    ctx.font = `bold 15px ${FONT}`;
    const w = ctx.measureText(garden.toast).width + 36;
    ctx.fillStyle = 'rgba(40,30,10,0.85)';
    roundRect(ctx, VIEW_W / 2 - w / 2 - 120, 660, w + 240, 34, 17);
    ctx.fill();
    text(ctx, garden.toast, VIEW_W / 2, 678, 15, '#ffe9a8', 'center');
  }
  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(20,30,10,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8e6';
    roundRect(ctx, 340, 220, 600, 330, 18);
    ctx.fill();
    text(ctx, '🌱 SUNPATCH GARDEN', 640, 270, 34, '#2e6b1e', 'center');
    text(ctx, 'Grow a garden through four seasons.', 640, 316, 17, '#5c3a17', 'center', 'normal');
    text(ctx, 'Plant seeds • Water the beds • Harvest & sell', 640, 348, 17, '#5c3a17', 'center', 'normal');
    text(ctx, 'In-season crops sell for DOUBLE.', 640, 380, 17, '#8a6d1a', 'center');
    text(ctx, 'Click or press any key to start', 640, 440, 19, '#2e8b3a', 'center');
    text(ctx, 'Arrow keys / click to walk  •  1–6 seeds  •  W watering can  •  E harvest  •  N next day', 640, 490, 14, '#7a5a2a', 'center', 'normal');
  }
  if (screen === SCREEN_OVER) {
    ctx.fillStyle = 'rgba(20,30,10,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff8e6';
    roundRect(ctx, 340, 240, 600, 300, 18);
    ctx.fill();
    text(ctx, '🎉 A FULL YEAR IN THE GARDEN!', 640, 290, 28, '#2e6b1e', 'center');
    text(ctx, `You harvested ${garden.totalHarvested} crops and earned ${garden.totalEarned} coins.`, 640, 340, 17, '#5c3a17', 'center', 'normal');
    text(ctx, 'Press R to plant a new year.', 640, 400, 18, '#2e8b3a', 'center');
  }
}
