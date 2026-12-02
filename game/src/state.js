// The whole game state in one plain object, created here and mutated by
// garden.js / economy.js. Rendering only ever reads it.

import { BED_COUNT, START_COINS, START_SEEDS } from './config.js';

export { eventFor } from './config.js';

export function emptyBed() {
  return {
    crop: null,      // crop id once planted
    age: 0,          // watered days of growth so far
    moisture: 55,    // soil water 0..100, carried from day to day
    health: 2,       // dry days a crop survives before it withers
    withered: false,
    sway: Math.random() * Math.PI * 2, // decorative phase, set deterministically in shots
  };
}

export function createGame() {
  return {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    basket: {},               // crop id -> harvested count waiting to sell
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    tool: 'water',
    seedChoice: 'radish',
    hoverBed: -1,
    harvested: 0,             // total produce picked this season
    earned: 0,                // total coins earned from selling
    over: false,
    log: 'Spring is here. Twelve days, twelve beds — make them count.',
  };
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((sum, n) => sum + n, 0);
}
