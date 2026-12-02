import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { buildWorld, startState, step } from '../src/core/physics.js';
import { jumpWindows } from './fairness.js';

// The shortest window, in milliseconds, a jump may have.
const SHORTEST = { Easy: 125, Medium: 85, Hard: 65, Expert: 50 };

/** Pads that throw a cube into death, or leave no time to react on landing. */
function padTraps(level) {
  const world = buildWorld(level);
  return world.items
    .filter((i) => (i.t === 'pad' || i.t === 'padLow') && i.r === 0)
    .filter((pad) => {
      const column = Math.floor(pad.cx);
      const here = startState(world, column);
      if (here.mode !== 'cube' || here.g !== 1) return false;
      let s = {
        ...startState(world), x: pad.cx - 2, speed: here.speed, used: here.used,
      };
      const run = (done) => {
        for (let i = 0; i < 480 && !s.dead && !s.won && !done(i); i += 1) s = step(world, s, false);
      };
      run(() => s.used.includes(pad.id));
      run(() => !s.grounded);
      run(() => s.grounded);
      run((i) => i >= 48); // a fifth of a second to react after landing
      return s.dead;
    })
    .map((pad) => Math.floor(pad.cx));
}

LEVELS.forEach((level) => {
  test(`${level.name}: riding a jump pad never kills`, () => {
    assert.deepEqual(padTraps(level), []);
  });

  test(`${level.name}: no jump is tighter than ${level.difficulty} allows`, () => {
    const shortest = SHORTEST[level.difficulty];
    const tight = jumpWindows(level)
      .filter((j) => j.ms < shortest)
      .map((j) => `column ${j.column}: ${j.ms}ms`);
    assert.deepEqual(tight, []);
  });
});

test('the first level asks for nothing but well-timed plain jumps', () => {
  const [first] = LEVELS;
  assert.ok(jumpWindows(first).every((j) => j.ms >= 170));
  assert.ok(first.objects.every((o) => !o.t.startsWith('orb') && o.t !== 'saw'));
});
