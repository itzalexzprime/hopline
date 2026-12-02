import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DT, HALF } from '../src/core/config.js';
import { buildWorld, startState, step } from '../src/core/physics.js';

const level = (objects, extra = {}) => ({ name: 't', music: 0, objects, ...extra });
const obj = (t, x, y = 0, r = 0) => ({ t, x, y, r });

function run(world, held, seconds, state = startState(world)) {
  let s = state;
  let peak = s.y;
  for (let i = 0; i < Math.round(seconds / DT); i += 1) {
    s = step(world, s, typeof held === 'function' ? held(s) : held);
    peak = Math.max(peak, s.y);
    if (s.dead || s.won) break;
  }
  return { s, peak };
}

test('cube rests on the ground and moves forward', () => {
  const { s } = run(buildWorld(level([obj('block', 50)])), false, 1);
  assert.equal(s.y, HALF);
  assert.ok(Math.abs(s.x - HALF - 10) < 0.1);
  assert.ok(s.grounded);
});

test('step never changes the state it was given', () => {
  const world = buildWorld(level([]));
  const before = startState(world);
  const copy = structuredClone(before);
  step(world, before, true);
  assert.deepEqual(before, copy);
});

test('a jump rises about two blocks and lands again', () => {
  const world = buildWorld(level([obj('block', 90)]));
  let first = true;
  const { s, peak } = run(world, () => { const h = first; first = false; return h; }, 1);
  assert.ok(peak - HALF > 1.9 && peak - HALF < 2.2, `rise ${peak - HALF}`);
  assert.equal(s.y, HALF);
});

test('a spike kills, jumping over it does not', () => {
  const world = buildWorld(level([obj('spike', 6), obj('block', 90)]));
  assert.ok(run(world, false, 1).s.dead);
  assert.ok(!run(world, (s) => s.x > 4 && s.x < 4.5, 1).s.dead);
});

test('cube lands on a block and dies running into a wall', () => {
  const wall = buildWorld(level([obj('block', 6, 0), obj('block', 6, 1)]));
  assert.ok(run(wall, false, 1).s.dead);
  const ledge = buildWorld(level([6, 7, 8, 9, 10, 11, 12].map((x) => obj('block', x))));
  const { s } = run(ledge, (st) => st.x > 3.5 && st.x < 4, 0.9);
  assert.ok(!s.dead);
  assert.equal(s.y, 1 + HALF);
});

test('a jump pad launches higher than a jump', () => {
  const { peak } = run(buildWorld(level([obj('pad', 4), obj('block', 90)])), false, 1);
  assert.ok(peak - HALF > 3);
});

test('an orb only fires on a new press made inside it', () => {
  const world = buildWorld(level([obj('orb', 5, 2), obj('block', 90)]));
  const jumpOnly = (s) => s.x > 3.5 && s.x < 3.8;
  const twice = run(world, (s) => jumpOnly(s) || (s.x > 5.3 && s.x < 5.6), 0.75);
  assert.ok(twice.peak > 4, `peak ${twice.peak}`);
  assert.ok(run(world, jumpOnly, 0.75).peak < 2.8);
});

test('ship climbs while held, ball flips gravity, wave goes diagonally', () => {
  const ship = buildWorld(level([obj('toShip', 2), obj('block', 90)]));
  assert.ok(run(ship, (s) => s.x > 3, 0.8).s.y > 3);
  const ball = buildWorld(level([obj('toBall', 2), obj('block', 90)]));
  const flipped = run(ball, (s) => s.x > 4 && s.x < 4.4, 1.5).s;
  assert.equal(flipped.g, -1);
  assert.equal(flipped.y, 10 - HALF);
  const wave = buildWorld(level([obj('toWave', 2), obj('block', 90)]));
  const w = run(wave, true, 0.5).s;
  assert.ok(w.mode === 'wave' && w.vy === w.speed);
});

test('speed and gravity portals apply, and the finish wins', () => {
  const world = buildWorld(level([obj('fast', 2), obj('flip', 4), obj('finish', 20)]));
  const { s } = run(world, false, 3);
  assert.ok(s.won);
  assert.equal(s.speed, 12.5);
  assert.equal(s.g, -1);
});

test('startState partway through picks up earlier portals', () => {
  const world = buildWorld(level([obj('toShip', 5), obj('slow', 8), obj('block', 30)]));
  const s = startState(world, 30);
  assert.equal(s.mode, 'ship');
  assert.equal(s.speed, 8);
  assert.ok(s.y > 1, 'starts above the block in the way');
});
