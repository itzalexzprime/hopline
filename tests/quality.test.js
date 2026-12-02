import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pixelRatio, createMeter, measure } from '../src/game/quality.js';

const feed = (meter, seconds, frames) => {
  let m = meter;
  for (let i = 0; i < frames; i += 1) m = measure(m, seconds);
  return m;
};

test('a dense phone screen is drawn within a pixel budget', () => {
  const ratio = pixelRatio(930, 430, 3, 1);
  assert.ok(930 * 430 * ratio * ratio <= 1_001_000, `${ratio}`);
  assert.equal(pixelRatio(400, 300, 1, 1), 1);
});

test('slow frames lower the quality while that helps, down to a floor', () => {
  const lowered = feed(createMeter(), 1 / 25, 26);
  assert.equal(lowered.scale, 0.8);
  const faster = feed(lowered, 1 / 35, 36);
  assert.equal(faster.scale, 0.65);
  assert.equal(feed(faster, 1 / 45, 200).scale, 0.65);
});

test('a phone held at 30 frames gets its sharp picture back', () => {
  const capped = feed(createMeter(), 1 / 30, 600);
  assert.equal(capped.scale, 1);
});

test('smooth play keeps full quality and a single hiccup is ignored', () => {
  assert.equal(feed(createMeter(), 1 / 60, 300).scale, 1);
  assert.equal(feed(measure(createMeter(), 0.1), 1 / 60, 120).scale, 1);
});

test('the frame rate is reported', () => {
  assert.equal(Math.round(feed(createMeter(), 1 / 60, 120).fps), 60);
});
