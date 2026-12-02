import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordTrail, trailRuns, ribbonOutline, TRAIL_LIFE } from '../src/game/trail.js';

const state = (extra = {}) => ({
  x: 1, y: 1, vy: 5, mode: 'wave', grounded: false, ticks: 12, ...extra,
});
const point = (mode, x, born = x * 3, y = 1) => ({
  x, y, born, mode,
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

test('a cube only leaves a trail in the air', () => {
  const resting = state({ mode: 'cube', grounded: true });
  const jumping = state({ mode: 'cube' });
  assert.equal(recordTrail([], resting, resting).length, 0);
  assert.equal(recordTrail([], jumping, jumping).length, 1);
});

test('old points drop off and the list handed in is left alone', () => {
  const old = Object.freeze([point('wave', 0, 0)]);
  const later = state({ ticks: TRAIL_LIFE.wave + 4 });
  assert.ok(recordTrail(old, later, later).every((p) => p.born > 0));
  assert.equal(old.length, 1);
});

test('a change of mode, or a gap such as time on the ground, starts a new run', () => {
  const runs = trailRuns([point('wave', 1), point('wave', 2), point('ship', 3)]);
  assert.deepEqual(runs.map((r) => [r.mode, r.points.length]), [['wave', 2], ['ship', 1]]);
  assert.equal(trailRuns([point('cube', 1, 3), point('cube', 9, 90)]).length, 2);
});

test('a ribbon is one outline that narrows to the width asked for', () => {
  const outline = ribbonOutline([point('ship', 0), point('ship', 1), point('ship', 2)], (p) => p.x);
  assert.equal(outline.length, 6);
  const across = (i) => Math.abs(outline[i].y - outline[outline.length - 1 - i].y);
  assert.deepEqual([across(0), across(1), across(2)], [0, 1, 2]);
});

test('a ribbon keeps its thickness around a sharp zigzag corner', () => {
  const corner = [point('wave', 0, 0, 0), point('wave', 1, 3, 1), point('wave', 2, 6, 0)];
  const outline = ribbonOutline(corner, () => 1);
  assert.ok(Math.abs(outline[1].y - outline[4].y) > 1.3);
});

test('a corner saved twice does not make a bump', () => {
  const a = point('wave', 0, 0, 0);
  const b = point('wave', 1, 3, 1);
  const c = point('wave', 2, 6, 0);
  assert.deepEqual(ribbonOutline([a, b, { ...b }, c], () => 1), ribbonOutline([a, b, c], () => 1));
});
