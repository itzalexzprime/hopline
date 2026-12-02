// Reads a song's data and says which notes start on each step.
import { notesAt as lanternNotes, stepSeconds } from './lanterns.js';
import { TRACKS } from './songs.js';

export { TRACKS, stepSeconds };

const SECTION_BARS = 4;
const CLASSIC_STEPS = 24 * 16;

export const songSteps = (song) => (song.classic
  ? CLASSIC_STEPS
  : song.form.length * SECTION_BARS * song.bar);

/** Keeps a note inside the range the instruments sound good in. */
const inRange = (note) => {
  if (note > 60) return inRange(note - 12);
  return note < -12 ? inRange(note + 12) : note;
};

const chordNote = (chord, digit) => {
  const i = Number(digit);
  return i === 8 ? chord[0] + 12 : chord[i % 4] + (i >= 4 ? 12 : 0);
};

function tuneNote(song, tokens, step) {
  if (step % song.grain) return null;
  const i = (step / song.grain) % tokens.length;
  if (!/^\d+$/.test(tokens[i])) return null;
  const degree = Number(tokens[i]);
  let held = 1;
  while (held < 8 && tokens[i + held] === '.') held += 1;
  const note = song.key + 24 + 12 * Math.floor(degree / 5) + song.scale[degree % 5];
  return { note: inRange(note), steps: held * song.grain };
}

/** Everything that starts on this step. `delay` is the swing, as a part of a step. */
export function notesAt(song, step) {
  if (song.classic) return lanternNotes(song, step);
  const at = step % songSteps(song);
  const bar = Math.floor(at / song.bar);
  const beat = at % song.bar;
  const part = song.form[Math.floor(bar / SECTION_BARS)];
  const playing = new Set(song.layers[part].split(' '));
  const chord = song.chords[bar % song.chords.length].map((n) => n + song.key);
  const delay = beat % 4 === 2 || beat % 2 === 1 ? song.swing : 0;
  const notes = [];
  const add = (voice, color, note, steps) => notes.push({
    voice, color, note: note === undefined ? note : inRange(note), steps, delay,
  });

  ['kick', 'snare', 'hat'].forEach((drum) => {
    if (playing.has(drum) && song.drums[drum][beat] === 'x') add(drum, song.sound.kit, undefined, 1);
  });
  if (playing.has('bass') && song.bass[beat] !== '.') {
    add('bass', song.sound.bass, chordNote(chord, song.bass[beat]), 2);
  }
  if (playing.has('arp') && song.arp[beat] !== '.') {
    add('arp', song.sound.arp, chordNote(chord, song.arp[beat]) + 24, 2);
  }
  if (playing.has('comp') && song.comp[beat] === 'x') {
    chord.slice(0, 3).forEach((n) => add('keys', song.sound.comp, n + 24, 3));
  }
  if (playing.has('pad') && beat === 0) {
    chord.slice(0, 3).forEach((n) => add('pad', song.sound.pad, n + 12, song.bar));
  }
  if (playing.has('lead')) {
    // Sections that build up use the quieter first tune.
    const tokens = part === 'chorus' || part === 'rest' ? song.chorus : song.verse;
    const note = tuneNote(song, tokens, at % (SECTION_BARS * song.bar * 2));
    if (note) add('lead', song.sound.lead, note.note, note.steps);
  }
  return notes;
}
