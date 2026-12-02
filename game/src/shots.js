// Deterministic screenshot scenes, reached with ?shot=<name>&seed=<n>.
// Each poses a real, reachable garden — mixed growth stages, the calendar,
// the inventories — so the screenshots show the game exactly as it plays.

import { mulberry32 } from './rng.js';
import { emptyBed } from './state.js';

function setBed(state, index, crop, age, moisture) {
  state.beds[index] = { ...emptyBed(), crop, age, moisture, health: 2 };
}

function pose(state, seed) {
  const rng = mulberry32(seed);
  state.beds.forEach((bed) => { bed.sway = rng() * Math.PI * 2; });
}

export function applyShot(state, name, seed = 1) {
  pose(state, seed);
  if (name === 'cover') {
    state.day = 6;
    state.coins = 87;
    state.seeds = { radish: 2, carrot: 1, tomato: 2, sunflower: 1, pumpkin: 0 };
    state.basket = { tomato: 2, radish: 3 };
    state.harvested = 5;
    state.earned = 47;
    setBed(state, 0, 'tomato', 4, 78);     // mature, glowing
    setBed(state, 1, 'sunflower', 5, 64);  // mature golden head
    setBed(state, 2, 'carrot', 2, 47);     // leafy
    setBed(state, 3, 'radish', 2, 83);     // mature
    setBed(state, 4, 'pumpkin', 5, 58);    // budding, flower out
    setBed(state, 5, 'radish', 0, 90);     // fresh seed, can hovering
    setBed(state, 6, 'tomato', 2, 35);     // leafy and thirsty
    setBed(state, 7, null, 0, 22);         // empty, dry
    setBed(state, 8, 'carrot', 3, 69);     // mature
    setBed(state, 9, 'sunflower', 2, 76);  // sprout
    setBed(state, 10, 'pumpkin', 2, 44);   // young vines
    setBed(state, 11, 'tomato', 1, 61);    // sprout
    state.tool = 'water';
    state.hoverBed = 5;
    state.log = 'The tomatoes are glowing — pick them while the soil is damp for double yield.';
  } else if (name === 'plant') {
    state.day = 2;
    state.coins = 31;
    state.seeds = { radish: 1, carrot: 2, tomato: 1, sunflower: 1, pumpkin: 0 };
    setBed(state, 0, 'radish', 1, 82);
    setBed(state, 1, 'carrot', 1, 74);
    setBed(state, 4, 'tomato', 1, 68);
    setBed(state, 2, null, 0, 57);
    setBed(state, 6, null, 0, 63);
    setBed(state, 9, null, 0, 41);
    state.tool = 'seed';
    state.seedChoice = 'carrot';
    state.hoverBed = 6;
    state.log = 'Day 2: satchel open, beds waiting. Carrots in hand.';
  } else if (name === 'harvest') {
    state.day = 8;
    state.coins = 132;
    state.seeds = { radish: 1, carrot: 0, tomato: 1, sunflower: 2, pumpkin: 1 };
    state.basket = { carrot: 4, tomato: 3, radish: 2 };
    state.harvested = 9;
    state.earned = 92;
    setBed(state, 0, 'pumpkin', 6, 55);    // the giant, ready
    setBed(state, 1, 'tomato', 4, 66);     // mature, gloves hovering
    setBed(state, 2, 'sunflower', 5, 48);  // mature
    setBed(state, 3, 'carrot', 2, 52);
    setBed(state, 5, 'radish', 2, 71);     // mature
    setBed(state, 6, 'pumpkin', 3, 59);
    setBed(state, 8, 'tomato', 3, 44);     // budding
    setBed(state, 9, 'carrot', 3, 38);     // mature but dry — single yield
    setBed(state, 10, 'sunflower', 1, 80);
    state.tool = 'harvest';
    state.hoverBed = 1;
    state.log = 'A basket half full and three crops glowing gold.';
  } else if (name === 'summary') {
    state.day = 13;
    state.over = true;
    state.coins = 214;
    state.earned = 268;
    state.harvested = 21;
    state.basket = { sunflower: 1 };
    state.seeds = { radish: 1, carrot: 1, tomato: 0, sunflower: 0, pumpkin: 1 };
    setBed(state, 0, 'sunflower', 5, 62);
    setBed(state, 1, 'pumpkin', 6, 57);
    setBed(state, 3, 'tomato', 4, 71);
    setBed(state, 6, 'radish', 2, 66);
    setBed(state, 9, 'carrot', 3, 49);
    state.log = 'The season has turned.';
  }
}
