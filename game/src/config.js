// Sunpatch Garden — design constants: crops, season, events, economy.
// Everything the other modules need to agree on lives here, and only here.

export const SEASON_DAYS = 12;
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS;

export const START_COINS = 40;

// A crop pays off on its own schedule: growDays is how many watered days it
// needs, thirst is how much soil moisture one day of growth drinks.
export const CROPS = {
  radish: {
    id: 'radish', name: 'Ruby Radish', seedCost: 3, growDays: 2, sell: 8, thirst: 30,
    hue: '#e5486c', leaf: '#3e7d3a', blurb: 'Fast and cheerful. Ready in 2 days.',
  },
  carrot: {
    id: 'carrot', name: 'Honey Carrot', seedCost: 5, growDays: 3, sell: 15, thirst: 35,
    hue: '#f08a24', leaf: '#4c9440', blurb: 'Steady earner. Ready in 3 days.',
  },
  tomato: {
    id: 'tomato', name: 'Sun Tomato', seedCost: 8, growDays: 4, sell: 26, thirst: 45,
    hue: '#e23b2e', leaf: '#35703a', blurb: 'Thirsty, but the fruit is worth it. 4 days.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunpetal Sunflower', seedCost: 10, growDays: 5, sell: 34, thirst: 40,
    hue: '#f5b921', leaf: '#3e7d3a', blurb: 'Tall and proud. Shines at the Sun Festival. 5 days.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Giant Pumpkin', seedCost: 14, growDays: 6, sell: 55, thirst: 50,
    hue: '#e06f1f', leaf: '#2f6b33', blurb: 'The long game. A giant payoff in 6 days.',
  },
};
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

export const START_SEEDS = { radish: 3, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0 };

// The season calendar: fixed events on fixed days, shown on screen from day 1,
// so planting early vs. saving beds for a bonus day is a real decision.
export const EVENTS = {
  3: { icon: '🌱', name: 'Sprout Fair', kind: 'radishDouble', desc: 'Radishes sell for double today.' },
  5: { icon: '🌧', name: 'Spring Rain', kind: 'rain', desc: 'Rain soaks every bed for free.' },
  7: { icon: '🧺', name: 'Market Day', kind: 'market', desc: 'Everything in the basket sells for +25%.' },
  9: { icon: '🌧', name: 'Spring Rain', kind: 'rain', desc: 'Rain soaks every bed for free.' },
  11: { icon: '🌻', name: 'Sun Festival', kind: 'sunDouble', desc: 'Sunflowers sell for double today.' },
};

export function eventFor(day) {
  return EVENTS[day] ?? null;
}

export const TOOLS = {  water: { id: 'water', icon: '💧', name: 'Watering Can', hint: 'Click a bed to soak its soil.' },
  seed: { id: 'seed', icon: '🌱', name: 'Seed Satchel', hint: 'Pick a seed below, then click an empty bed.' },
  harvest: { id: 'harvest', icon: '🧤', name: 'Harvest Gloves', hint: 'Click a glowing, mature crop to pick it.' },
  clear: { id: 'clear', icon: '🧹', name: 'Compost Hoe', hint: 'Click a withered crop to clear the bed.' },
};
export const TOOL_ORDER = ['water', 'seed', 'harvest', 'clear'];
