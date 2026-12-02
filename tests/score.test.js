import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, SONG_STEPS, notesAt, stepSeconds } from '../src/game/score.js';
import { LIMITS } from '../src/core/config.js';

const song = (track) => Array.from({ length: SONG_STEPS }, (_, i) => notesAt(track, i));

test('every track a level can choose exists', () => {
  assert.equal(TRACKS.length, LIMITS.music);
});

TRACKS.forEach((track) => {
  test(`${track.name} plays only sensible notes`, () => {
    song(track).flat().forEach((n) => {
      if (n.note !== undefined) assert.ok(Number.isInteger(n.note) && n.note >= -12 && n.note <= 60, `${n.voice} ${n.note}`);
      assert.ok(n.steps > 0);
    });
  });

  test(`${track.name} builds up and has a tune`, () => {
    const bars = Array.from({ length: SONG_STEPS / 16 }, (_, b) => song(track).slice(b * 16, b * 16 + 16).flat());
    const voices = (b) => new Set(bars[b].map((n) => n.voice));
    assert.ok(!voices(0).has('lead'), 'no tune in the opening');
    assert.ok(voices(12).has('lead') && voices(12).has('pad') && voices(12).has('kick'), 'full chorus');
    assert.ok(!voices(20).has('kick'), 'a breather');
  });

  test(`${track.name} loops`, () => {
    assert.deepEqual(notesAt(track, SONG_STEPS + 5), notesAt(track, 5));
  });
});

test('step length follows the tempo', () => {
  assert.equal(stepSeconds({ bpm: 120 }), 0.125);
});
