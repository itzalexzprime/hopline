import { buildWorld, startState, step } from '../src/core/physics.js';

const key = (s) => [
  s.ticks, Math.round(s.y * 12), Math.round(s.vy * 2), s.g, s.mode,
  +s.grounded, +s.buffer, +s.wasHeld, s.used.length,
].join();

/**
 * Searches press/release choices for a way to the finish.
 * The input can only change every `every` ticks, so a solution needs no finer timing than that.
 */
export function solve(level, { every = 12, budget = 400_000 } = {}) {
  const world = buildWorld(level);
  const stack = [startState(world)];
  const seen = new Set();
  let furthest = 0;
  let tries = 0;

  while (stack.length && tries < budget) {
    const from = stack.pop();
    // Pushed in this order so "keep doing the same thing" is tried first.
    [!from.wasHeld, from.wasHeld].forEach((held) => {
      let s = from;
      for (let i = 0; i < every && !s.dead && !s.won; i += 1) s = step(world, s, held);
      tries += 1;
      furthest = Math.max(furthest, s.x);
      if (s.dead) return;
      const k = key(s);
      if (!seen.has(k)) {
        seen.add(k);
        stack.push(s);
      }
    });
    const top = stack[stack.length - 1];
    if (top?.won) return { won: true, furthest: world.endX, seconds: top.ticks / 240 };
  }
  return { won: false, furthest, seconds: 0 };
}
