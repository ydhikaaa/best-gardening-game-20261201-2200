// Coins in, coins out: buying seeds and selling the basket, with the season
// calendar's price events applied to whatever is sold today.

import { CROPS, eventFor } from './config.js';

export function priceFor(state, cropId) {
  const base = CROPS[cropId].sell;
  const event = eventFor(state.day);
  if (!event) return base;
  if (event.kind === 'market') return Math.round(base * 1.25);
  if (event.kind === 'radishDouble' && cropId === 'radish') return base * 2;
  if (event.kind === 'sunDouble' && cropId === 'sunflower') return base * 2;
  return base;
}

export function basketValue(state) {
  return Object.entries(state.basket)
    .reduce((sum, [cropId, n]) => sum + priceFor(state, cropId) * n, 0);
}

export function buySeed(state, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (state.coins < cost) return `Not enough coins for a ${CROPS[cropId].name} seed.`;
  state.coins -= cost;
  state.seeds[cropId] += 1;
  return `${CROPS[cropId].name} seed added to the satchel.`;
}

export function sellAll(state) {
  const value = basketValue(state);
  if (value <= 0) return 'The basket is empty — harvest something first.';
  state.coins += value;
  state.earned += value;
  state.basket = {};
  return `Sold the whole basket for ${value} coins.`;
}
