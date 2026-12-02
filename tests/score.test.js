import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, SONG_STEPS, notesAt, stepSeconds } from '../src/game/score.js';
import { LIMITS } from '../src/core/config.js';
import { LEVELS } from '../src/levels/index.js';

const song = (track) => Array.from({ length: SONG_STEPS }, (_, i) => notesAt(track, i));
const VOICES = ['kick', 'snare', 'hat', 'bass', 'pad', 'keys', 'arp', 'lead'];

test('every track a level can choose exists', () => {
  assert.equal(TRACKS.length, LIMITS.music);
});

test('each built-in level has a song of its own', () => {
  assert.equal(new Set(LEVELS.map((l) => l.music)).size, LEVELS.length);
});

test('no two songs share a name or a tune', () => {
  assert.equal(new Set(TRACKS.map((t) => t.name)).size, TRACKS.length);
  assert.equal(new Set(TRACKS.map((t) => t.chorus.join(' '))).size, TRACKS.length);
});

TRACKS.forEach((track) => {
  test(`${track.name} plays only sensible notes`, () => {
    song(track).flat().forEach((n) => {
      assert.ok(VOICES.includes(n.voice), n.voice);
      if (n.note !== undefined) {
        assert.ok(Number.isInteger(n.note) && n.note >= -12 && n.note <= 60, `${n.voice} ${n.note}`);
      }
      assert.ok(n.steps > 0);
    });
  });

  test(`${track.name} builds up and has a tune`, () => {
    const all = song(track);
    const voices = (bar) => new Set(all.slice(bar * 16, bar * 16 + 16).flat().map((n) => n.voice));
    assert.ok(!voices(0).has('lead'), 'no tune in the opening');
    assert.ok(voices(0).has('keys') && voices(0).has('pad'), 'soft opening');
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
