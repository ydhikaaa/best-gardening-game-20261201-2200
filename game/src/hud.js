// DOM panels around the canvas: the season calendar, the tool in hand, the
// seed shelf, the harvest basket and the season summary. Built once here,
// refreshed after every action — this file owns every element it creates.

import { CROPS, CROP_ORDER, SEASON_DAYS, TOOLS, TOOL_ORDER, eventFor } from './config.js';
import { basketValue, priceFor } from './economy.js';
import { basketCount } from './state.js';

const $ = (id) => document.getElementById(id);

export function buildPanel(handlers) {
  // tool buttons
  const toolRow = $('toolRow');
  for (const id of TOOL_ORDER) {
    const tool = TOOLS[id];
    const btn = document.createElement('button');
    btn.className = 'toolBtn';
    btn.dataset.tool = id;
    btn.innerHTML = `<span class="toolIcon">${tool.icon}</span>${tool.name}`;
    btn.addEventListener('click', () => handlers.onTool(id));
    toolRow.appendChild(btn);
  }
  // seed shelf
  const seedList = $('seedList');
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('div');
    row.className = 'seedRow';
    row.dataset.crop = id;
    row.innerHTML = `
      <span class="swatch" style="background:${crop.hue}"></span>
      <span class="seedMain">
        <span class="seedName">${crop.name}</span>
        <span class="seedInfo">${crop.blurb}</span>
        <span class="seedMeta">sells ${crop.sell} · seed ${crop.seedCost}</span>
      </span>
      <span class="seedCount"></span>
      <button class="pickBtn">Plant</button>
      <button class="buyBtn">+${crop.seedCost}c</button>`;
    row.querySelector('.pickBtn').addEventListener('click', () => handlers.onPickSeed(id));
    row.querySelector('.buyBtn').addEventListener('click', () => handlers.onBuy(id));
    seedList.appendChild(row);
  }
  $('sellBtn').addEventListener('click', handlers.onSell);
  $('endDayBtn').addEventListener('click', handlers.onEndDay);
  $('restartBtn').addEventListener('click', handlers.onRestart);
}

export function updatePanel(state) {
  // header wallet
  $('coins').textContent = `🪙 ${state.coins}`;
  $('dayLabel').textContent = state.over ? 'Season over' : `Day ${state.day} of ${SEASON_DAYS}`;

  // season calendar: every day visible, events marked, today lit up
  const cal = $('calendar');
  cal.innerHTML = '';
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const event = eventFor(d);
    const cell = document.createElement('div');
    cell.className = 'calDay'
      + (d < state.day ? ' past' : '')
      + (d === state.day && !state.over ? ' today' : '')
      + (event ? ' event' : '');
    cell.title = event ? `Day ${d}: ${event.name} — ${event.desc}` : `Day ${d}`;
    cell.innerHTML = `<b>${d}</b>${event ? `<span>${event.icon}</span>` : ''}`;
    cal.appendChild(cell);
  }
  const todayEvent = state.over ? null : eventFor(state.day);
  $('eventLine').textContent = todayEvent
    ? `${todayEvent.icon} Today is ${todayEvent.name}: ${todayEvent.desc}`
    : '🌤️ A plain, good gardening day.';

  // in-hand
  const tool = TOOLS[state.tool];
  $('handIcon').textContent = state.tool === 'seed' ? '🌱' : tool.icon;
  $('handName').textContent = state.tool === 'seed'
    ? `${CROPS[state.seedChoice].name} Seeds`
    : tool.name;
  $('handHint').textContent = tool.hint;
  document.querySelectorAll('.toolBtn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tool === state.tool);
  });

  // seed shelf counts + selection
  document.querySelectorAll('.seedRow').forEach((row) => {
    const id = row.dataset.crop;
    row.querySelector('.seedCount').textContent = `×${state.seeds[id]}`;
    row.classList.toggle('chosen', state.tool === 'seed' && state.seedChoice === id);
  });

  // harvest basket
  const list = $('basketList');
  const entries = Object.entries(state.basket).filter(([, n]) => n > 0);
  if (entries.length === 0) {
    list.innerHTML = '<div class="emptyNote">Nothing picked yet. Mature crops glow gold.</div>';
  } else {
    list.innerHTML = entries.map(([id, n]) =>
      `<div class="basketRow"><span class="swatch" style="background:${CROPS[id].hue}"></span>${CROPS[id].name}<b>×${n}</b><span class="basketSum">${priceFor(state, id) * n}c</span></div>`,
    ).join('');
  }
  $('sellBtn').textContent = `Sell basket (${basketValue(state)}c)`;
  $('sellBtn').disabled = basketCount(state) === 0;

  $('endDayBtn').textContent = state.over
    ? '🌙 Season over'
    : `🌙 End Day ${state.day} →`;
  $('endDayBtn').disabled = state.over;

  $('log').textContent = state.log;

  // season summary overlay
  const summary = $('summary');
  if (state.over) {
    summary.hidden = false;
    const score = state.earned + state.coins;
    const rating = score >= 320 ? '🏆 Master Gardener'
      : score >= 220 ? '🌟 Market Favourite'
        : score >= 130 ? '🌿 Promising Grower' : '🌱 Seedling Steps';
    $('summaryStats').innerHTML = `
      <div>🧺 Produce picked<b>${state.harvested}</b></div>
      <div>🪙 Earned selling<b>${state.earned}</b></div>
      <div>👛 Coins in purse<b>${state.coins}</b></div>
      <div>⭐ Season score<b>${score}</b></div>`;
    $('summaryRating').textContent = rating;
  } else {
    summary.hidden = true;
  }
}
