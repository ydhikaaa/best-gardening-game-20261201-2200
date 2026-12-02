// Boot: build the state, wire the panels and the canvas, run the sway loop.
// With ?shot=<name> the garden is posed by shots.js instead of played.

import { createGame } from './state.js';
import { buildPanel, updatePanel } from './hud.js';
import { attachInput } from './input.js';
import { drawGarden } from './render.js';
import { endDay } from './garden.js';
import { buySeed, sellAll } from './economy.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

let state = createGame();
if (shot) applyShot(state, shot, Number(params.get('seed') ?? 1));

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const refresh = () => updatePanel(state);

buildPanel({
  onTool(id) { state.tool = id; sfx.click(); refresh(); },
  onPickSeed(id) { state.seedChoice = id; state.tool = 'seed'; sfx.click(); refresh(); },
  onBuy(id) {
    const before = state.seeds[id];
    state.log = buySeed(state, id);
    if (state.seeds[id] > before) sfx.coin(); else sfx.error();
    refresh();
  },
  onSell() {
    const before = state.coins;
    state.log = sellAll(state);
    if (state.coins > before) sfx.coin(); else sfx.error();
    refresh();
  },
  onEndDay() {
    if (state.over) return;
    state.log = endDay(state);
    sfx.day();
    refresh();
  },
  onRestart() {
    state = createGame();
    sfx.click();
    refresh();
  },
});
attachInput(canvas, () => state, refresh);
refresh();

function frame(t) {
  drawGarden(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__shotReady = true;
