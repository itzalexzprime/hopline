// Finds where a level makes you jump, and picks a moment on the song's beat for each one.
import { DT } from '../src/core/config.js';
import { buildWorld, startState, step } from '../src/core/physics.js';
import { near } from '../src/core/world.js';
import { stepSeconds } from '../src/game/score.js';
import { survivable, tap } from '../tests/fairness.js';

const AHEAD = 14;
const flies = (s) => s.mode === 'ship' || s.mode === 'wave';

/** Runs a cube or ball without pressing until death, a win, flight or `limit` steps. */
function coast(world, from, limit = 720) {
  const states = [from];
  let s = from;
  for (let i = 0; i < limit && !s.dead && !s.won && !flies(s); i += 1) {
    s = step(world, s, false);
    states.push(s);
  }
  return states;
}

/** Whether leaving a flight here is safe, not just the instant before hitting a wall. */
const landsSafely = (world, s) => coast(world, s, 720)
  .some((f) => !f.dead && (f.won || flies(f) || f.x > s.x + 2.5));

/** Maps physics ticks to the song's sixteenth notes. */
function grid(song) {
  const ticks = stepSeconds(song) / DT;
  return {
    step: (tick) => Math.round(tick / ticks),
    tick: (index) => Math.round(index * ticks),
    // A quarter note is the strongest place to jump, then an eighth, then a sixteenth.
    rank(tick) {
      const index = Math.round(tick / ticks);
      if (Math.round(index * ticks) !== tick) return 0;
      if (index % 4 === 0) return 3;
      return index % 2 === 0 ? 2 : 1;
    },
  };
}

/** Flies a ship or wave stretch, changing the button only on the beat grid. */
function flyThrough(world, from, beat) {
  const stack = [from];
  const seen = new Set();
  let tries = 0;
  while (stack.length && tries < 300_000) {
    const start = stack.pop();
    const next = beat.tick(beat.step(start.ticks) + 1);
    for (const held of [!start.wasHeld, start.wasHeld]) {
      let s = start;
      while (s.ticks < next && !s.dead && !s.won && flies(s)) s = step(world, s, held);
      tries += 1;
      if (!s.dead && (s.won || (!flies(s) && landsSafely(world, s)))) return s;
      if (!flies(s)) continue;
      const key = `${s.ticks},${Math.round(s.y * 12)},${Math.round(s.vy * 2)},${s.g},${+s.wasHeld}`;
      if (!s.dead && !seen.has(key)) {
        seen.add(key);
        stack.push(s);
      }
    }
  }
  return null;
}

const touchesOrb = (world, s) => near(world, s.x, 1)
  .some((i) => i.def.group === 'orb' && Math.hypot(i.cx - s.x, i.cy - s.y) < 1);

/** The best moment to press before the death at the end of `path`, or null. */
function choose(world, path, beat) {
  const end = path[path.length - 1];
  const clears = (after) => coast(world, after, 360)
    .some((f) => !f.dead && (f.x > end.x + 0.6 || flies(f)));
  const works = path.filter((s) => {
    if (s.dead || end.x - s.x >= 9 || !(s.grounded || touchesOrb(world, s))) return false;
    const after = tap(world, s);
    return clears(after) && survivable(world, after, Math.min(world.endX, end.x + AHEAD));
  });
  if (!works.length) return null;
  const middle = works[Math.floor(works.length / 2)].ticks;
  const best = (a, b) => beat.rank(b.ticks) - beat.rank(a.ticks)
    || Math.abs(a.ticks - middle) - Math.abs(b.ticks - middle);
  return [...works].sort(best)[0];
}

const padsUsed = (world, before, after) => after.used.slice(before.used.length)
  .filter((id) => world.items[id].def.group === 'pad').length;

/**
 * Plays a level pressing on the beat. Returns the sixteenth notes that deserve a hit,
 * how many presses landed exactly on the beat, and whether the finish was reached.
 */
export function beatmap(level, song) {
  const world = buildWorld(level);
  const beat = grid(song);
  const hits = new Set();
  let presses = 0;
  let onBeat = 0;
  let state = startState(world);

  for (let guard = 0; guard < 600 && !state.won; guard += 1) {
    if (flies(state)) {
      state = flyThrough(world, state, beat);
      if (!state) break;
      continue;
    }
    const path = coast(world, state);
    const end = path[path.length - 1];
    const chosen = end.dead ? choose(world, path, beat) : null;
    if (end.dead && !chosen) break;

    // Pads bounce you without a press: mark those moments too.
    const until = chosen ? chosen.ticks : end.ticks;
    path.forEach((s, i) => {
      if (i && s.ticks <= until && padsUsed(world, path[i - 1], s)) hits.add(beat.step(s.ticks));
    });
    if (!chosen) {
      state = end;
      continue;
    }
    hits.add(beat.step(chosen.ticks));
    presses += 1;
    if (beat.rank(chosen.ticks)) onBeat += 1;
    const flight = coast(world, tap(world, chosen), 240);
    // Carry on from the first landing, or from just past the obstacle if still airborne.
    state = flight.find((s, i) => i > 2 && (s.grounded || touchesOrb(world, s) || flies(s)))
      ?? flight[flight.length - 1];
    if (state.dead) break;
  }

  return {
    hits: [...hits].sort((a, b) => a - b),
    presses,
    onBeat,
    finished: Boolean(state?.won),
  };
}
