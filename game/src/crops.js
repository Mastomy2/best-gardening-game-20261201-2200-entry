// Sunpatch Garden — crop definitions and how each crop looks at every stage.
// One job: what a crop is (price, days, season) and how it is drawn, so the
// renderer never hard-codes a plant shape and a new crop is one entry here.
export const CROPS = {
  tomato: {
    name: 'Tomato', seedPrice: 5, sellPrice: 12, growDays: 3, season: 'Summer',
    leaf: '#2e8b3a', fruit: '#e23b2e', blurb: 'Fast vine, loves Summer sun',
  },
  carrot: {
    name: 'Carrot', seedPrice: 3, sellPrice: 8, growDays: 2, season: 'Spring',
    leaf: '#3fae4a', fruit: '#ff7f2a', blurb: 'Quick root, loves Spring rain',
  },
  pumpkin: {
    name: 'Pumpkin', seedPrice: 8, sellPrice: 22, growDays: 4, season: 'Autumn',
    leaf: '#2f7d32', fruit: '#ff8c1a', blurb: 'Slow giant, loves Autumn chill',
  },
  sunflower: {
    name: 'Sunflower', seedPrice: 4, sellPrice: 10, growDays: 3, season: 'Summer',
    leaf: '#3c9a3c', fruit: '#ffd23e', blurb: 'Tall and bright, loves Summer',
  },
  strawberry: {
    name: 'Strawberry', seedPrice: 4, sellPrice: 11, growDays: 2, season: 'Spring',
    leaf: '#2e8b3a', fruit: '#ff4d6d', blurb: 'Fast berries, loves Spring rain',
  },
  corn: {
    name: 'Corn', seedPrice: 6, sellPrice: 14, growDays: 4, season: 'Summer',
    leaf: '#4a9a3a', fruit: '#ffd23e', blurb: 'Tall golden stalks, loves Summer',
  },
};

export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin', 'sunflower', 'strawberry', 'corn'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ready!'];

/** Growth 0..1 maps to a stage index 0..3. */
export function stageOf(growth) {
  if (growth >= 1) return 3;
  if (growth >= 0.66) return 2;
  if (growth >= 0.33) return 1;
  return 0;
}

/** Draw one plant of `cropId` at stage `stage`, centred at (x, y), ~`s` px tall. */
export function drawPlant(ctx, cropId, stage, x, y, s) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = Math.max(2, s * 0.03);
  if (stage === 0) {
    // Two seed leaves poking out of the soil.
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-s * 0.14, -s * 0.22, -s * 0.2, -s * 0.3);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(s * 0.14, -s * 0.22, s * 0.2, -s * 0.3);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-s * 0.18, -s * 0.3, s * 0.09, s * 0.05, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.18, -s * 0.3, s * 0.09, s * 0.05, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    // A small sprout: stem plus three leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.34); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (const a of [-0.9, 0, 0.9]) {
      ctx.beginPath();
      ctx.ellipse(Math.sin(a) * s * 0.16, -s * 0.3 - Math.abs(Math.cos(a)) * s * 0.06, s * 0.11, s * 0.06, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    // A bushy plant with buds, not yet fruiting.
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-0.2, -0.22, 0.2], [0.2, -0.22, 0.2], [0, -0.38, 0.22], [-0.08, -0.12, 0.18], [0.1, -0.12, 0.18]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff7c0';
    ctx.beginPath(); ctx.arc(-s * 0.12, -s * 0.4, s * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.14, -s * 0.34, s * 0.05, 0, Math.PI * 2); ctx.fill();
  } else {
    // Mature plant, fruit visible — each crop has its own silhouette.
    if (cropId === 'sunflower') {
      ctx.strokeStyle = '#3c7a2e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.62); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-s * 0.14, -s * 0.3, s * 0.13, s * 0.06, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.14, -s * 0.42, s * 0.13, s * 0.06, 0.5, 0, Math.PI * 2); ctx.fill();
      const cx = 0, cy = -s * 0.68;
      ctx.fillStyle = crop.fruit;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * s * 0.2, cy + Math.sin(a) * s * 0.2, s * 0.09, s * 0.05, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(cx, cy, s * 0.13, 0, Math.PI * 2); ctx.fill();
    } else if (cropId === 'carrot') {
      ctx.strokeStyle = crop.leaf;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.lineTo(-s * 0.14, -s * 0.42); ctx.moveTo(0, -s * 0.05); ctx.lineTo(0, -s * 0.48); ctx.moveTo(0, -s * 0.05); ctx.lineTo(s * 0.14, -s * 0.42); ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.06); ctx.lineTo(s * 0.12, -s * 0.06); ctx.lineTo(0, s * 0.22); ctx.closePath(); ctx.fill();
    } else if (cropId === 'pumpkin') {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-s * 0.26, -s * 0.1, s * 0.2, s * 0.09, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.26, -s * 0.1, s * 0.2, s * 0.09, 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.3, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d96a00';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.15, s * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#3c7a2e';
      ctx.beginPath(); ctx.moveTo(0, -s * 0.3); ctx.quadraticCurveTo(s * 0.06, -s * 0.42, s * 0.12, -s * 0.4); ctx.stroke();
    } else if (cropId === 'strawberry') {
      // Low spreading berry bush: pink-red berries with white flowers.
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, r] of [[-0.24, -0.1, 0.18], [0.24, -0.1, 0.18], [0, -0.22, 0.2], [-0.12, -0.02, 0.16], [0.12, -0.02, 0.16]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-0.18, -0.08], [0.16, -0.12], [0.02, -0.2], [-0.05, 0.02], [0.2, 0.0]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, s * 0.07, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(-s * 0.22, -s * 0.26, s * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.28, s * 0.04, 0, Math.PI * 2); ctx.fill();
    } else if (cropId === 'corn') {
      // Tall stalk: long leaves, a golden cob mid-stem, tassel on top.
      ctx.strokeStyle = '#3c7a2e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.72); ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-s * 0.2, -s * 0.3, s * 0.2, s * 0.07, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.2, -s * 0.45, s * 0.2, s * 0.07, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-s * 0.16, -s * 0.58, s * 0.16, s * 0.06, -0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(s * 0.1, -s * 0.32, s * 0.09, s * 0.17, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a9a3a';
      ctx.lineWidth = Math.max(1.5, s * 0.02);
      for (let i = 0; i < 3; i += 1) {
        ctx.beginPath(); ctx.moveTo(s * 0.04, -s * (0.2 + i * 0.09)); ctx.lineTo(s * 0.16, -s * (0.2 + i * 0.09)); ctx.stroke();
      }
      ctx.strokeStyle = '#e8c33a';
      ctx.beginPath(); ctx.moveTo(0, -s * 0.72); ctx.lineTo(-s * 0.08, -s * 0.84); ctx.moveTo(0, -s * 0.72); ctx.lineTo(0, -s * 0.86); ctx.moveTo(0, -s * 0.72); ctx.lineTo(s * 0.08, -s * 0.84); ctx.stroke();
    } else {
      // Tomato vine: leafy bush with red fruit.
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, r] of [[-0.2, -0.2, 0.2], [0.2, -0.2, 0.2], [0, -0.36, 0.22], [0, -0.1, 0.2]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-0.16, -0.14], [0.18, -0.2], [0.02, -0.3]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, s * 0.1, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}
