// Pointer handling: which bed is under the cursor, and what the tool in
// hand does to it. Every action ends with a sound, a sparkle and a refresh.

import { bedRect, burst, VIEW_W, VIEW_H } from './render.js';
import { plant, water, harvest, clearBed, isMature } from './garden.js';
import { sfx } from './audio.js';

export function attachInput(canvas, getState, refresh) {
  const locate = (e) => {
    const state = getState();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (VIEW_W / r.width);
    const y = (e.clientY - r.top) * (VIEW_H / r.height);
    for (let i = 0; i < state.beds.length; i++) {
      const b = bedRect(i);
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return i;
    }
    return -1;
  };

  canvas.addEventListener('pointermove', (e) => { getState().hoverBed = locate(e); });
  canvas.addEventListener('pointerleave', () => { getState().hoverBed = -1; });

  canvas.addEventListener('click', (e) => {
    const state = getState();
    const i = locate(e);
    if (i < 0 || state.over) return;
    const bed = state.beds[i];
    const { x, y, w } = bedRect(i);
    const cx = x + w / 2;
    const cy = y + 46;

    if (state.tool === 'water') {
      state.log = water(state, i);
      sfx.water();
      burst(cx, cy, '#7ec8e3', 12);
    } else if (state.tool === 'seed') {
      const had = bed.crop;
      state.log = plant(state, i);
      if (!had && state.beds[i].crop) { sfx.plant(); burst(cx, cy, '#7fae4c', 10); }
      else sfx.error();
    } else if (state.tool === 'harvest') {
      const ripe = isMature(bed);
      state.log = harvest(state, i);
      if (ripe) { sfx.harvest(); burst(cx, cy, '#f5b921', 14); }
      else sfx.error();
    } else if (state.tool === 'clear') {
      const wasWithered = bed.withered;
      state.log = clearBed(state, i);
      if (wasWithered) { sfx.plant(); burst(cx, cy, '#b9a888', 8); }
      else sfx.error();
    }
    refresh();
  });
}
