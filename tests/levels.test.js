import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { validateLevel, encodeLevel } from '../src/core/level.js';
import { buildWorld, startState, step } from '../src/core/physics.js';
import { solve } from './solver.js';

// How often a player must be able to change input, in 240ths of a second.
const TIMING = { Easy: 16, Medium: 12, Hard: 10, Expert: 8 };

LEVELS.forEach((level) => {
  test(`${level.name} is valid and can be shared`, async () => {
    assert.equal(validateLevel(level).objects.length, level.objects.length);
    assert.ok((await encodeLevel(level)).startsWith('H1'));
  });

  test(`${level.name} can be finished`, () => {
    const result = solve(level, { every: TIMING[level.difficulty] });
    assert.ok(result.won, `stuck at column ${result.furthest.toFixed(1)}`);
    assert.ok(result.seconds > 30 && result.seconds < 60, `${result.seconds}s long`);
  });

  test(`${level.name} cannot be finished by doing nothing`, () => {
    const world = buildWorld(level);
    let s = startState(world);
    while (!s.dead && !s.won) s = step(world, s, false);
    assert.ok(s.dead);
  });
});
