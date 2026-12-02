import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS } from '../src/levels/index.js';
import { BEATS } from '../src/levels/beats.js';
import { TRACKS, notesAt, stepSeconds } from '../src/game/score.js';
import { hitNotes } from '../src/game/hits.js';
import { beatmap } from '../tools/beatmap-core.js';

LEVELS.forEach((level) => {
  const song = TRACKS[level.music];

  test(`${level.name}: its hits match where you jump (else run node tools/beatmap.js)`, () => {
    const map = beatmap(level, song);
    assert.ok(map.finished, 'pressing on the beat reaches the finish');
    assert.deepEqual(BEATS[level.id], map.hits);
    assert.ok(map.onBeat / map.presses >= 0.85, `${map.onBeat} of ${map.presses} on the beat`);
  });

  test(`${level.name}: a hit sounds in its own song's instruments`, () => {
    const notes = hitNotes(song, BEATS[level.id][0]);
    assert.deepEqual(notes.map((n) => n.voice), ['kick', 'arp']);
    assert.ok(notes.every((n) => n.steps > 0));
  });
});

test('adding hits leaves the song itself untouched', () => {
  const before = JSON.stringify(notesAt(TRACKS[5], 200));
  hitNotes(TRACKS[5], 200);
  assert.equal(JSON.stringify(notesAt(TRACKS[5], 200)), before);
  assert.ok(stepSeconds(TRACKS[5]) > 0);
});
