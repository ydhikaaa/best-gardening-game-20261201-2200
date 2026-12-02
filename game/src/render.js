// Canvas renderer: the garden itself — soil beds whose colour tells you how
// damp they are, and every crop drawn recognisably at each of its five
// growth stages. DOM panels are hud.js's job; this file only paints.

import { BED_COLS, BED_ROWS, CROPS } from './config.js';
import { cropStage, isMature } from './garden.js';

export const VIEW_W = 760;
export const VIEW_H = 560;
const PAD = 26;
const GAP = 18;
export const BED_W = Math.floor((VIEW_W - PAD * 2 - GAP * (BED_COLS - 1)) / BED_COLS);
export const BED_H = Math.floor((VIEW_H - PAD * 2 - GAP * (BED_ROWS - 1)) / BED_ROWS);

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return { x: PAD + col * (BED_W + GAP), y: PAD + row * (BED_H + GAP), w: BED_W, h: BED_H };
}

const particles = [];
export function burst(x, y, color, n = 10) {
  for (let i = 0; i < n; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 1.6,
      vy: -Math.random() * 1.8 - 0.4,
      life: 1,
      color,
    });
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }
function mix(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [a, b] = [p(c1), p(c2)];
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join(',')})`;
}

function leaf(ctx, x, y, len, angle, color, width = 5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, width, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, h, color, bend = 0) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + bend, y - h / 2, x + bend * 1.6, y - h);
  ctx.stroke();
  return { x: x + bend * 1.6, y: y - h };
}

// One painter per crop; `s` is the growth stage 0..4. Every crop keeps its
// own silhouette at every stage, so a screenshot reads at a glance.
const PAINTERS = {
  radish(ctx, cx, gy, s, crop) {
    if (s === 0) return seedDots(ctx, cx, gy);
    leaf(ctx, cx, gy - 4, 16 + s * 5, -0.7, crop.leaf);
    leaf(ctx, cx, gy - 4, 16 + s * 5, Math.PI + 0.7, crop.leaf);
    leaf(ctx, cx, gy - 4, 12 + s * 5, -1.5, crop.leaf, 4);
    if (s >= 2) { // the pink shoulder swells out of the soil
      ctx.fillStyle = crop.hue;
      ctx.beginPath();
      ctx.ellipse(cx, gy - 2, 6 + s * 3.4, 5 + s * 2.4, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
    if (s === 4) {
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(cx - 4, gy - 12, 3, 5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  carrot(ctx, cx, gy, s, crop) {
    if (s === 0) return seedDots(ctx, cx, gy);
    const blades = 3 + s * 2;
    for (let i = 0; i < blades; i++) {
      const a = -Math.PI / 2 + (i - (blades - 1) / 2) * 0.24;
      leaf(ctx, cx, gy - 2, 14 + s * 7, a, crop.leaf, 2.6);
    }
    if (s >= 3) { // orange shoulder peeking out
      ctx.fillStyle = crop.hue;
      ctx.beginPath();
      ctx.ellipse(cx, gy - 1, 5 + (s - 2) * 3, 4 + (s - 2) * 2, 0, Math.PI, Math.PI * 2);
      ctx.fill();
    }
  },
  tomato(ctx, cx, gy, s, crop) {
    if (s === 0) return seedDots(ctx, cx, gy);
    const top = stem(ctx, cx, gy, 18 + s * 13, crop.leaf, 4);
    leaf(ctx, cx, gy - 10, 20 + s * 4, -0.5, crop.leaf, 7);
    leaf(ctx, cx, gy - 10, 20 + s * 4, Math.PI + 0.5, crop.leaf, 7);
    leaf(ctx, top.x, top.y, 16 + s * 3, -1.2, crop.leaf, 6);
    if (s === 3) { // yellow flowers, one green fruit
      flower(ctx, cx - 12, gy - 26, '#ffd94d');
      flower(ctx, cx + 13, gy - 20, '#ffd94d');
      fruit(ctx, cx + 6, gy - 14, 6, '#7fae4c');
    }
    if (s === 4) {
      fruit(ctx, cx - 13, gy - 18, 9, crop.hue);
      fruit(ctx, cx + 12, gy - 26, 10, crop.hue);
      fruit(ctx, cx + 1, gy - 10, 8, '#f0654a');
    }
  },
  sunflower(ctx, cx, gy, s, crop) {
    if (s === 0) return seedDots(ctx, cx, gy);
    const h = 22 + s * 16;
    const top = stem(ctx, cx, gy, h, crop.leaf, 3);
    leaf(ctx, cx, gy - h * 0.4, 20, -0.4, crop.leaf, 7);
    leaf(ctx, cx, gy - h * 0.55, 20, Math.PI + 0.4, crop.leaf, 7);
    if (s === 3) { // closed green bud
      ctx.fillStyle = '#5d8a3c';
      ctx.beginPath();
      ctx.ellipse(top.x, top.y - 4, 8, 11, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (s === 4) { // the big golden head
      ctx.fillStyle = crop.hue;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(top.x + Math.cos(a) * 13, top.y - 6 + Math.sin(a) * 13, 7, 4.4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6e4520';
      ctx.beginPath();
      ctx.arc(top.x, top.y - 6, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  pumpkin(ctx, cx, gy, s, crop) {
    if (s === 0) return seedDots(ctx, cx, gy);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    for (const dir of [-1, 1]) { // sprawling vines
      ctx.beginPath();
      ctx.moveTo(cx, gy - 2);
      ctx.quadraticCurveTo(cx + dir * 22, gy - 10 - s * 2, cx + dir * (26 + s * 7), gy - 3);
      ctx.stroke();
      leaf(ctx, cx + dir * (24 + s * 6), gy - 4, 13 + s * 2, dir > 0 ? -0.4 : Math.PI + 0.4, crop.leaf, 6);
    }
    leaf(ctx, cx, gy - 4, 16 + s * 3, -1.4, crop.leaf, 7);
    if (s === 3) {
      flower(ctx, cx - 8, gy - 12, '#ffd94d');
      fruit(ctx, cx + 10, gy - 6, 7, '#8fae4c');
    }
    if (s === 4) { // the giant itself, ribbed and proud
      ctx.fillStyle = crop.hue;
      ctx.beginPath();
      ctx.ellipse(cx, gy - 13, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c25e17';
      ctx.lineWidth = 2;
      for (const off of [-12, 0, 12]) {
        ctx.beginPath();
        ctx.ellipse(cx + off, gy - 13, 6, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#4c7031';
      ctx.fillRect(cx - 2, gy - 31, 4, 6);
    }
  },
};

function seedDots(ctx, cx, gy) {
  ctx.fillStyle = '#4a3220';
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx, gy - 3, 3.4, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function flower(ctx, x, y, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}
function fruit(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawBed(ctx, state, bed, index, t) {
  const { x, y, w, h } = bedRect(index);
  // wooden frame
  ctx.fillStyle = '#9a6a3f';
  roundRect(ctx, x - 4, y - 4, w + 8, h + 8, 12);
  ctx.fill();
  ctx.fillStyle = '#7d552f';
  roundRect(ctx, x - 4, y - 4, w + 8, 10, 6);
  ctx.fill();
  // soil: pale and cracked when dry, dark and rich when damp
  ctx.fillStyle = mix('#c49a68', '#68452a', bed.moisture / 100);
  roundRect(ctx, x, y, w, h, 9);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 3;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + (h / 4) * i);
    ctx.lineTo(x + w - 10, y + (h / 4) * i);
    ctx.stroke();
  }
  // dew sparkles on soaked soil, so a well-watered bed reads at a glance
  if (bed.moisture >= 85) {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (const [dx, dy] of [[18, 16], [w - 24, 12], [w / 2, 8], [30, h - 30]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const cx = x + w / 2;
  const gy = y + h - 34;
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    if (bed.withered) {
      ctx.save();
      ctx.globalAlpha = 0.75;
      stem(ctx, cx, gy, 26, '#8a7a5c', 10);
      leaf(ctx, cx + 8, gy - 24, 14, 0.9, '#9a8a68', 4);
      leaf(ctx, cx + 8, gy - 24, 12, 2.4, '#9a8a68', 4);
      ctx.restore();
    } else {
      ctx.save();
      const stage = cropStage(bed);
      if (stage >= 1) {
        ctx.translate(cx, gy);
        ctx.rotate(Math.sin(t / 800 + bed.sway) * 0.025);
        ctx.translate(-cx, -gy);
      }
      PAINTERS[bed.crop](ctx, cx, gy, stage, crop);
      ctx.restore();
      if (isMature(bed)) {
        ctx.strokeStyle = `rgba(245,185,33,${0.65 + Math.sin(t / 300) * 0.25})`;
        ctx.lineWidth = 3;
        roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 8);
        ctx.stroke();
      }
    }
  }
  // moisture meter: a slim blue bar along the bed's foot
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  roundRect(ctx, x + 10, y + h - 14, w - 20, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#4aa3d8';
  if (bed.moisture > 2) {
    roundRect(ctx, x + 10, y + h - 14, (w - 20) * (bed.moisture / 100), 6, 3);
    ctx.fill();
  }
  // hover highlight
  if (state.hoverBed === index) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    roundRect(ctx, x - 1, y - 1, w + 2, h + 2, 10);
    ctx.stroke();
  }
}

function drawCan(ctx, x, y) {
  // The watering can, drawn in hand above the hovered bed: teal body,
  // long spout with a rose head, handle, and three falling droplets.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2e8b9a';
  roundRect(ctx, -16, -8, 32, 22, 5);
  ctx.fill();
  ctx.fillStyle = '#22707e';
  ctx.beginPath(); // spout
  ctx.moveTo(-14, 2);
  ctx.lineTo(-30, 12);
  ctx.lineTo(-26, 17);
  ctx.lineTo(-12, 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath(); // rose head
  ctx.ellipse(-29, 15, 5, 3.4, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#22707e'; // handle
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(4, -12, 10, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7ec8e3'; // droplets
  for (const [dx, dy] of [[-33, 24], [-27, 30], [-21, 25]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawGarden(ctx, state, t) {
  // grass surround
  ctx.fillStyle = '#8fae5a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 197) % VIEW_W;
    const gy = (i * 131) % VIEW_H;
    ctx.fillRect(gx, gy, 14, 3);
  }
  state.beds.forEach((bed, i) => drawBed(ctx, state, bed, i, t));
  if (state.tool === 'water' && state.hoverBed >= 0) {
    const { x, y, w } = bedRect(state.hoverBed);
    drawCan(ctx, x + w - 26, y + 16);
  }
  // particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life -= 0.02;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
