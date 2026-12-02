// How forgiving is each jump? A person cannot hit a window of a few thousandths of a second.
import { buildWorld, startState, step } from '../src/core/physics.js';
import { near } from '../src/core/world.js';

const AHEAD = 14; // blocks that must stay survivable after a jump

/** Can the cube get from here to column `goal`, tapping with 1/20s freedom? */
export function survivable(world, from, goal, seen = new Set()) {
  const stack = [from];
  while (stack.length) {
    const start = stack.pop();
    for (const held of [true, false]) {
      let s = start;
      for (let i = 0; i < 12 && !s.dead && !s.won; i += 1) s = step(world, s, held);
      if (s.won || (!s.dead && s.x >= goal)) return true;
      const key = `${s.ticks},${Math.round(s.y * 12)},${Math.round(s.vy)},${s.g},${+s.wasHeld},${s.used.length}`;
      if (!s.dead && !seen.has(key)) {
        seen.add(key);
        stack.push(s);
      }
    }
  }
  return false;
}

/** Runs without pressing until death, a win, a mode change or `limit` steps. */
export function coast(world, from, limit = 720) {
  const states = [from];
  let s = from;
  for (let i = 0; i < limit && !s.dead && !s.won && s.mode === 'cube'; i += 1) {
    s = step(world, s, false);
    states.push(s);
  }
  return states;
}

export const tap = (world, from) => {
  let s = from;
  for (let i = 0; i < 6 && !s.dead; i += 1) s = step(world, s, true);
  return s;
};

/**
 * Plays the cube parts of a level the way a careful person would: when doing nothing
 * would be fatal, find every moment at which one tap works and press in the middle.
 * Returns each jump's column and window width in milliseconds.
 */
export function jumpWindows(level) {
  const world = buildWorld(level);
  const starts = world.items.filter((i) => i.t === 'toCube').map((i) => Math.floor(i.cx) + 1);
  return [0, ...starts].flatMap((column) => stretch(world, startState(world, column)));
}

/** An orb needs a second press in the air, which this does not play: skip past it. */
function pastOrb(world, x) {
  const orbs = near(world, x, 6).filter((i) => i.def.group === 'orb');
  return orbs.length ? startState(world, Math.ceil(Math.max(...orbs.map((o) => o.cx))) + 6) : null;
}

function stretch(world, from) {
  const windows = [];
  let state = from;
  for (let guard = 0; guard < 400 && !state.won; guard += 1) {
    if (state.mode !== 'cube') return windows;
    const path = coast(world, state);
    const end = path[path.length - 1];
    if (!end.dead) {
      state = end;
      continue;
    }
    // A jump only counts if it carries the cube past what would have killed it.
    const clears = (s) => coast(world, s, 360).some((f) => !f.dead && f.x > end.x + 0.6);
    const good = path.filter((s) => s.grounded && !s.dead && end.x - s.x < 8
      && clears(tap(world, s))
      && survivable(world, tap(world, s), Math.min(world.endX, end.x + AHEAD)));
    if (!good.length) {
      const beyond = pastOrb(world, end.x);
      if (!beyond) return [...windows, { column: Math.round(end.x), ms: 0 }];
      state = beyond;
      continue;
    }
    windows.push({ column: Math.round(good[0].x), ms: Math.round((good.length / 240) * 1000) });
    const chosen = tap(world, good[Math.floor(good.length / 2)]);
    const flight = coast(world, chosen, 240);
    const landed = flight.find((s, i) => i > 2 && s.grounded);
    state = landed ?? flight[flight.length - 1];
    if (state.dead) {
      const beyond = pastOrb(world, state.x);
      if (!beyond) return [...windows, { column: Math.round(state.x), ms: 0 }];
      state = beyond;
    }
  }
  return windows;
}
