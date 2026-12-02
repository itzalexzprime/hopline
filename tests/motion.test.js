import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blend, createLook, follow, eventsBetween, age } from '../src/game/motion.js';

const state = (extra = {}) => ({
  x: 1, y: 1, vy: 0, g: 1, mode: 'cube', angle: 0, grounded: true, used: [], ticks: 0, ...extra,
});

test('blend draws between the last two physics states', () => {
  const mid = blend(state(), state({ x: 2, y: 3, angle: 10 }), 0.5);
  assert.deepEqual([mid.x, mid.y, mid.angle], [1.5, 2, 5]);
});

test('blend does not slide across a jump in position, such as a respawn', () => {
  assert.equal(blend(state({ x: 90 }), state({ x: 1 }), 0.5).x, 1);
});

test('a landing eases the cube flat instead of snapping', () => {
  const tilted = createLook(state({ angle: 60 }));
  const next = follow(tilted, state({ angle: 90 }), 1 / 60);
  assert.ok(next.angle > 60 && next.angle < 90, `${next.angle}`);
  let look = next;
  for (let i = 0; i < 60; i += 1) look = follow(look, state({ angle: 90 }), 1 / 60);
  assert.ok(Math.abs(look.angle - 90) < 0.5);
});

test('in the air the drawn angle keeps up exactly', () => {
  const look = follow(createLook(state()), state({ angle: 45, grounded: false }), 1 / 60);
  assert.equal(look.angle, 45);
});

test('landing, using something and changing mode are noticed', () => {
  const air = state({ grounded: false, vy: -12 });
  assert.deepEqual(eventsBetween(air, state()).map((e) => e.type), ['land']);
  assert.deepEqual(eventsBetween(state(), state({ used: [4] })).map((e) => e.type), ['use']);
  assert.deepEqual(eventsBetween(state(), state({ mode: 'ship' })).map((e) => e.type), ['morph']);
  assert.deepEqual(eventsBetween(state(), state()), []);
});

test('effects fade out and are dropped', () => {
  const effects = [{ type: 'land', age: 0 }];
  assert.equal(age(effects, 0.1)[0].age, 0.1);
  assert.deepEqual(age(effects, 1), []);
});
