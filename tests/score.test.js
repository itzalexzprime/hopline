import { createHash } from 'node:crypto';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRACKS, songSteps, notesAt, stepSeconds } from '../src/game/score.js';
import { LIMITS } from '../src/core/config.js';
import { LEVELS } from '../src/levels/index.js';

const song = (track) => Array.from({ length: songSteps(track) }, (_, i) => notesAt(track, i));
const VOICES = ['kick', 'snare', 'hat', 'bass', 'pad', 'keys', 'arp', 'lead'];
const NEW = TRACKS.filter((t) => !t.classic);
const different = (what, pick) => test(`no two new songs share their ${what}`, () => {
  const values = NEW.map((t) => JSON.stringify(pick(t)));
  assert.equal(new Set(values).size, NEW.length, values.join('\n'));
});

test('every track a level can choose exists', () => {
  assert.equal(TRACKS.length, LIMITS.music);
});

test('each built-in level has a song of its own', () => {
  assert.equal(new Set(LEVELS.map((l) => l.music)).size, LEVELS.length);
});

test('no two songs share a name', () => {
  assert.equal(new Set(TRACKS.map((t) => t.name)).size, TRACKS.length);
});

test("Last Ridge's song plays exactly the notes players liked", () => {
  const kept = TRACKS[LEVELS.find((l) => l.id === 'last-ridge').music];
  const notes = JSON.stringify(song(kept));
  assert.equal(
    createHash('sha256').update(notes).digest('hex'),
    '5ea6a8434aa95d35ae884060aa53668b1363151d4a6dce0fc36dd70bcf2c3555',
  );
});
different('tempo', (t) => t.bpm);
different('lead instrument', (t) => t.sound.lead);
different('drum pattern', (t) => t.drums);
different('bass line', (t) => t.bass);
different('song structure', (t) => t.form.map((part) => t.layers[part]));
different('tune rhythm', (t) => t.chorus.map((token) => (/\d/.test(token) ? 'n' : token)));

test('the set mixes time signatures, swing and drumless writing', () => {
  assert.ok(NEW.filter((t) => t.bar === 12).length >= 2);
  assert.ok(NEW.some((t) => t.swing > 0));
  assert.ok(new Set(NEW.map((t) => t.sound.kit)).size >= 5);
});

TRACKS.forEach((track) => {
  test(`${track.name}: patterns fit its bar`, { skip: track.classic }, () => {
    Object.values({ ...track.drums, bass: track.bass, arp: track.arp, comp: track.comp })
      .forEach((pattern) => assert.equal(pattern.length, track.bar, pattern));
  });

  test(`${track.name} plays only sensible notes`, () => {
    song(track).flat().forEach((n) => {
      assert.ok(VOICES.includes(n.voice), n.voice);
      if (n.note !== undefined) {
        assert.ok(Number.isInteger(n.note) && n.note >= -12 && n.note <= 60, `${n.voice} ${n.note}`);
      }
      assert.ok(n.steps > 0 && (n.delay ?? 0) >= 0 && (n.delay ?? 0) < 1);
    });
  });

  test(`${track.name} opens without the tune, then plays it`, () => {
    const all = song(track);
    const lead = (from, to) => all.slice(from * track.bar, to * track.bar).flat()
      .some((n) => n.voice === 'lead');
    assert.ok(!lead(0, 4));
    assert.ok(lead(4, 24));
  });

  test(`${track.name} loops`, () => {
    assert.deepEqual(notesAt(track, songSteps(track) + 5), notesAt(track, 5));
  });
});

test('step length follows the tempo', () => {
  assert.equal(stepSeconds({ bpm: 120 }), 0.125);
});
