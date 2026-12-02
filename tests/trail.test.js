import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordTrail, trailRuns, TRAIL_LIFE } from '../src/game/trail.js';

const state = (extra = {}) => ({
  x: 1, y: 1, vy: 5, mode: 'wave', grounded: false, ticks: 12, ...extra,
});

test('a wave records the exact corner where it turns', () => {
  const before = state({ x: 4, y: 3, vy: 10, ticks: 13 });
  const after = state({ x: 4.04, y: 2.96, vy: -10, ticks: 14 });
  const trail = recordTrail([], before, after);
  assert.deepEqual([trail[0].x, trail[0].y], [4, 3]);
});

test('ship, ball and wave leave a trail even along the ground', () => {
  ['ship', 'ball', 'wave'].forEach((mode) => {
    const on = state({ mode, grounded: true, vy: 0 });
    assert.equal(recordTrail([], on, on).length, 1, mode);
  });
});

test('a cube only leaves dots in the air', () => {
  const resting = state({ mode: 'cube', grounded: true, ticks: 14 });
  const jumping = state({ mode: 'cube', ticks: 14 });
  assert.equal(recordTrail([], resting, resting).length, 0);
  assert.equal(recordTrail([], jumping, jumping).length, 1);
});

test('old points drop off and the list handed in is left alone', () => {
  const old = Object.freeze([{ x: 0, y: 0, born: 0, mode: 'wave' }]);
  const later = state({ ticks: TRAIL_LIFE.wave + 4 });
  assert.ok(recordTrail(old, later, later).every((p) => p.born > 0));
  assert.equal(old.length, 1);
});

test('a change of mode starts a new run', () => {
  const point = (mode, x) => ({ x, y: 1, born: 0, mode });
  const runs = trailRuns([point('wave', 1), point('wave', 2), point('ship', 3)]);
  assert.deepEqual(runs.map((r) => [r.mode, r.points.length]), [['wave', 2], ['ship', 1]]);
});
