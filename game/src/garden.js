// Garden rules: what planting, watering, harvesting and sleeping do to beds.
// Pure state transitions — no DOM, no drawing — so the day cycle is testable
// and the screenshot scenes can pose any garden they like.

import { CROPS, SEASON_DAYS, eventFor } from './config.js';
import { emptyBed } from './state.js';

export function cropStage(bed) {
  if (!bed.crop) return -1;
  if (bed.withered) return 0;
  const crop = CROPS[bed.crop];
  const ratio = bed.age / crop.growDays;
  if (ratio >= 1) return 4;                    // mature, ready to harvest
  return Math.min(3, Math.floor(ratio * 4));   // 0 seed, 1 sprout, 2 leafy, 3 budding
}

export function isMature(bed) {
  return !!bed.crop && !bed.withered && bed.age >= CROPS[bed.crop].growDays;
}

export function plant(state, index) {
  const bed = state.beds[index];
  if (bed.crop) return 'That bed is taken.';
  if (state.seeds[state.seedChoice] <= 0) return `No ${CROPS[state.seedChoice].name} seeds left — buy more below.`;
  state.seeds[state.seedChoice] -= 1;
  const moisture = bed.moisture;
  state.beds[index] = { ...emptyBed(), crop: state.seedChoice, moisture, sway: bed.sway };
  return `${CROPS[state.seedChoice].name} planted. Keep its soil damp!`;
}

export function water(state, index) {
  const bed = state.beds[index];
  bed.moisture = 100;
  return bed.crop ? 'Soaked. That crop will grow tonight.' : 'Soil soaked and ready for seed.';
}

export function harvest(state, index) {
  const bed = state.beds[index];
  if (!isMature(bed)) return 'Not ripe yet — give it more watered days.';
  // A crop picked while its soil is still damp yields double: watering right
  // up to harvest day is worth real produce.
  const picked = bed.moisture >= 50 ? 2 : 1;
  state.basket[bed.crop] = (state.basket[bed.crop] ?? 0) + picked;
  state.harvested += picked;
  const name = CROPS[bed.crop].name;
  state.beds[index] = { ...emptyBed(), moisture: bed.moisture, sway: bed.sway };
  return picked === 2 ? `${name} picked ×2 — plump from damp soil!` : `${name} picked.`;
}

export function clearBed(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) return 'That bed is already empty.';
  if (!bed.withered) return 'That crop is alive — harvest it or let it grow.';
  state.beds[index] = { ...emptyBed(), moisture: bed.moisture, sway: bed.sway };
  return 'Withered crop composted. The bed is ready again.';
}

// One night passes: watered crops grow, dry crops suffer, soil dries out by
// each crop's thirst, then the calendar turns — and rain, when it comes,
// arrives at dawn and soaks everything for free.
export function endDay(state) {
  const notes = [];
  for (const bed of state.beds) {
    if (!bed.crop || bed.withered) continue;
    if (bed.moisture >= 25) {
      bed.age += 1;
      if (isMature(bed)) notes.push(`${CROPS[bed.crop].name} is ready!`);
    } else {
      bed.health -= 1;
      if (bed.health <= 0) {
        bed.withered = true;
        notes.push(`A ${CROPS[bed.crop].name} withered from thirst.`);
      }
    }
    bed.moisture = Math.max(0, bed.moisture - CROPS[bed.crop].thirst);
  }
  // Morning dew settles on bare soil: an empty bed left alone slowly
  // recovers a little moisture, so resting a bed is worth something.
  for (const bed of state.beds) {
    if (!bed.crop) bed.moisture = Math.min(100, bed.moisture + 8);
  }
  state.day += 1;
  if (state.day > SEASON_DAYS) {
    state.over = true;
    return 'The season has turned.';
  }
  const event = eventFor(state.day);
  if (event?.kind === 'rain') {
    for (const bed of state.beds) bed.moisture = 100;
    notes.push('Spring rain soaked every bed.');
  }
  if (event) notes.push(`Today: ${event.name} — ${event.desc}`);
  return notes[0] ?? 'A quiet night. The garden grew in the dark.';
}
