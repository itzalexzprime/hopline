// Our own songs, written as data. Notes are semitones above A2.
// A song is 24 bars of 16 steps: opening (4), verse (8), chorus (8), breather (4).
const BAR = 16;
export const SONG_STEPS = 24 * BAR;
export const stepSeconds = ({ bpm }) => 60 / bpm / 4;

const minor = (root) => [root, root + 3, root + 7];
const major = (root) => [root, root + 4, root + 7];
const SCALE = [0, 3, 5, 7, 10]; // minor pentatonic

// Tunes are scale degrees, one token per eighth note; "." lets the last note ring.
const tune = (text) => text.trim().split(/\s+/);

function track(name, bpm, key, chords, parts) {
  return Object.freeze({
    name,
    bpm,
    key,
    chords,
    ...parts,
    verse: tune(parts.verse),
    chorus: tune(parts.chorus),
  });
}

// Drum and bass patterns: x plays, o plays the octave above (bass only).
export const TRACKS = Object.freeze([
  track('Morning walk', 112, 0, [minor(0), major(-4), major(3), major(-2)], {
    kick: 'x.......x.......',
    bass: 'x.....o.x...o...',
    arp: [0, 1, 2, 1],
    verse: '0 . 2 . 3 . 2 . 4 . . . 3 . 2 . 0 . 2 . 3 . 5 . 4 . . . . . . .',
    chorus: '5 . . 7 6 . 5 . 4 . 3 . 4 . . . 5 . . 7 8 . 7 . 5 . 4 . 3 . . .',
  }),
  track('Crossing', 126, 0, [minor(0), minor(5), major(-4), major(-2)], {
    kick: 'x...x...x...x...',
    bass: '..x...x...x...o.',
    arp: [0, 2, 1, 2],
    verse: '5 . 5 4 . 3 . . 3 . 4 3 . 2 . . 5 . 5 4 . 3 . 4 5 . 7 . 5 . . .',
    chorus: '7 . 8 7 5 . 7 . 8 . 10 . 8 . 7 . 7 . 8 7 5 . 4 . 3 . 4 . 5 . . .',
  }),
  track('High ridge', 140, 2, [minor(0), major(-4), major(-2), minor(0)], {
    kick: 'x...x...x..xx...',
    bass: 'x.ox..oxx.ox..ox',
    arp: [0, 1, 2, 3],
    verse: '0 3 . 5 . 3 0 . 2 4 . 6 . 4 2 . 0 3 . 5 . 7 8 . 7 . 5 . 3 . . .',
    chorus: '10 . 8 . 7 8 . 5 . 7 . 8 . 5 . . 10 . 8 . 7 8 . 10 . 12 . 10 . 8 . .',
  }),
  track('Lantern', 100, -2, [minor(0), major(3), major(-2), minor(5)], {
    kick: 'x.........x.....',
    bass: 'x.......o...x...',
    arp: [2, 1, 0, 1],
    verse: '2 . . . 4 . 3 . . . 2 . 0 . . . 2 . . . 4 . 5 . . . 4 . . . . .',
    chorus: '7 . . 5 . . 4 . 5 . . . 3 . . . 7 . . 5 . . 8 . 7 . . . . . . .',
  }),
  track('Gearwork', 132, -4, [minor(0), minor(0), major(-4), major(-5)], {
    kick: 'x..x..x.x..x..x.',
    bass: 'xx.o.xx.xx.o.x.o',
    arp: [0, 0, 2, 1],
    verse: '5 5 . 5 . 3 . . 4 4 . 4 . 2 . . 5 5 . 5 . 7 . . 8 . 7 . 5 . . .',
    chorus: '10 10 . 8 7 . 8 . 10 . 7 . 5 . 7 . 10 10 . 8 7 . 8 . 12 . 10 . 8 . . .',
  }),
  track('Far summit', 150, 3, [minor(0), major(-4), major(3), major(-2)], {
    kick: 'x...x...x...x.x.',
    bass: 'x.x.o.x.x.x.o.x.',
    arp: [0, 2, 3, 2],
    verse: '0 . 5 . 4 5 . 7 . 5 . 4 . 3 . . 0 . 5 . 4 5 . 8 . 7 . 5 . 7 . .',
    chorus: '10 . . 12 . 10 8 . 7 . . 8 . 10 . . 12 . . 13 . 12 10 . 8 . 10 . 12 . . .',
  }),
]);

const scaleNote = (degree) => 12 * Math.floor(degree / 5) + SCALE[degree % 5];

function melody(tokens, step, key) {
  if (step % 2) return null;
  const i = (step / 2) % tokens.length;
  const token = tokens[i];
  if (token === '.' || token === undefined) return null;
  let held = 1;
  while (held < 4 && tokens[i + held] === '.') held += 1;
  return { voice: 'lead', note: key + 24 + scaleNote(Number(token)), steps: held * 2 };
}

/** Everything that starts on this sixteenth note. */
export function notesAt(song, step) {
  const at = step % SONG_STEPS;
  const bar = Math.floor(at / BAR);
  const beat = at % BAR;
  const part = bar < 4 ? 'opening' : bar < 12 ? 'verse' : bar < 20 ? 'chorus' : 'breather';
  const [root, third, fifth] = song.chords[bar % song.chords.length].map((n) => n + song.key);
  const chordTones = [root, third, fifth, root + 12];
  const drums = part !== 'breather';
  const fill = (bar === 11 || bar === 23) && beat >= 12;
  const notes = [];
  const add = (voice, note, steps = 1) => notes.push(note === undefined
    ? { voice, steps }
    : { voice, note, steps });

  if (drums && song.kick[beat] === 'x') add('kick');
  if ((drums && part !== 'opening' && beat % 8 === 4) || fill) add('snare');
  if (drums && (part === 'chorus' ? beat % 2 === 0 : beat % 4 === 2)) add('hat');
  if (drums && song.bass[beat] !== '.' && song.bass[beat] !== undefined) {
    add('bass', root + (song.bass[beat] === 'o' ? 12 : 0), 2);
  }
  if (beat === 0 && (part === 'chorus' || part === 'breather')) {
    [root, third, fifth].forEach((n) => add('pad', n + 12, BAR));
  }
  if (beat % 2 === 0) add('arp', chordTones[song.arp[(beat / 2) % song.arp.length]] + 24, 1);

  const tokens = part === 'verse' ? song.verse : part === 'chorus' ? song.chorus : null;
  if (tokens) {
    const note = melody(tokens, at - (part === 'verse' ? 4 : 12) * BAR, song.key);
    if (note) notes.push(note);
  }
  return notes;
}
