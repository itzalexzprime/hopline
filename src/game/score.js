// Our own songs, written as data. Notes are semitones above A2.
// The mood is soft keys and wide chords over a light electronic beat.
// A song is 24 bars of 16 steps: opening (4), verse (8), chorus (8), breather (4).
const BAR = 16;
export const SONG_STEPS = 24 * BAR;
export const stepSeconds = ({ bpm }) => 60 / bpm / 4;

// Four-note chords give the warm, unresolved colour.
const SHAPES = Object.freeze({
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  add9: [0, 4, 7, 14],
  min9: [0, 3, 7, 14],
  sus: [0, 5, 7, 12],
});
const chords = (text) => text.split(' ').map((word) => {
  const [root, shape] = word.split(':');
  return SHAPES[shape].map((n) => Number(root) + n);
});

// Tunes are scale degrees, one token per eighth note.
// "." lets the last note ring, "_" is silence.
const tune = (text) => text.trim().split(/\s+/);
const MAJOR = [0, 2, 4, 7, 9]; // pentatonic
const MINOR = [0, 3, 5, 7, 10];

function track({ chordText, verse, chorus, ...rest }) {
  return Object.freeze({
    ...rest,
    chords: chords(chordText),
    verse: tune(verse),
    chorus: tune(chorus),
  });
}

// Drum and bass patterns: x plays, o plays the octave above (bass only).
// `voice` is the instrument that carries the tune.
export const TRACKS = Object.freeze([
  // 0: First Light
  track({
    name: 'Dew', bpm: 100, key: 3, scale: MAJOR, voice: 'piano',
    chordText: '0:maj7 -3:min7 5:maj7 7:sus',
    kick: 'x.......x.......', hat: '..x...x...x...x.', bass: 'x.........x.....',
    arp: [0, 1, 2, 3, 2, 1],
    verse: '4 . . . 2 . 3 . . . . . _ _ _ _ 2 . . . 1 . 0 . . . . . _ _ _ _',
    chorus: '5 . 7 . . 6 5 . 4 . . . _ _ 2 . 5 . 7 . . 8 7 . 5 . . . . . _ _',
  }),
  // 1: Switchback
  track({
    name: 'Paper Boats', bpm: 112, key: -2, scale: MINOR, voice: 'pluck',
    chordText: '0:min9 -4:maj7 3:add9 -2:sus',
    kick: 'x...x...x...x...', hat: '..x...x...x...xx', bass: '..x...x...x...o.',
    arp: [0, 2, 1, 3],
    verse: '0 . 3 2 . . 4 . 3 . . . _ _ _ _ 0 . 3 2 . . 5 . 4 . . . 2 . _ _',
    chorus: '5 5 . 7 . 5 4 . 5 . 3 . _ _ 4 . 5 5 . 8 . 7 5 . 4 . . . 3 . _ _',
  }),
  // 2: Thin Air
  track({
    name: 'Cold Window', bpm: 132, key: 0, scale: MINOR, voice: 'bell',
    chordText: '0:min7 5:min9 -4:maj7 -5:min7',
    kick: 'x...x...x..x....', hat: 'x.x.x.x.x.x.x.xx', bass: 'x..x..o.x..x..o.',
    arp: [3, 2, 1, 0, 1, 2],
    verse: '5 . . 4 . . 3 . _ _ 2 . 3 . . . 5 . . 7 . . 8 . _ _ 7 . 5 . . .',
    chorus: '10 . 8 . 7 . . 8 . 5 . . _ _ 7 . 10 . 8 . 12 . . 10 . 8 . . . . _ _',
  }),
  // 3: Pebble Run
  track({
    name: 'Tin Garden', bpm: 94, key: 5, scale: MAJOR, voice: 'bell',
    chordText: '0:add9 -5:add9 -3:min7 5:maj7',
    kick: 'x.........x.....', hat: '....x.......x...', bass: 'x.......o.......',
    arp: [0, 2, 3, 2],
    verse: '2 . . . _ _ 4 . 3 . . . _ _ _ _ 2 . . . _ _ 5 . 4 . . . _ _ _ _',
    chorus: '5 . . 4 . . 2 . 4 . . . . . _ _ 7 . . 5 . . 4 . 5 . . . . . _ _',
  }),
  // 4: Clockwork
  track({
    name: 'Small Machines', bpm: 124, key: -4, scale: MINOR, voice: 'pluck',
    chordText: '0:min7 0:min9 -4:maj7 -2:add9',
    kick: 'x..x..x.x..x..x.', hat: 'xxx.xxx.xxx.xxxx', bass: 'x.xo..x.x.xo..o.',
    arp: [0, 0, 2, 1, 3, 1],
    verse: '5 _ 5 _ 3 . . _ 4 _ 4 _ 2 . . _ 5 _ 5 _ 7 . . _ 8 . 7 . 5 . . _',
    chorus: '10 10 _ 8 7 _ 8 . 10 _ 7 . 5 _ 7 . 10 10 _ 8 7 _ 8 . 12 . 10 . 8 . . _',
  }),
  // 5: Last Ridge
  track({
    name: 'Far Lanterns', bpm: 140, key: 2, scale: MINOR, voice: 'piano',
    chordText: '0:min9 -4:maj7 3:maj7 -2:sus',
    kick: 'x...x...x...x.x.', hat: '..x...x...x.x.x.', bass: 'x.x.o.x.x.x.o.x.',
    arp: [0, 1, 2, 3, 2, 3, 1, 2],
    verse: '0 . 5 . . 4 5 . 7 . . . 5 . 4 . 3 . 5 . . 4 3 . 2 . . . _ _ _ _',
    chorus: '10 . . . 12 . 10 8 7 . . . 8 . 10 . 12 . . . 13 . 12 10 8 . . . 10 . . .',
  }),
  // 6: Undertow
  track({
    name: 'Deep Water', bpm: 86, key: -5, scale: MINOR, voice: 'piano',
    chordText: '0:min7 -4:maj7 -7:maj7 -2:add9',
    kick: 'x......x..x.....', hat: '..x...x...x...x.', bass: 'x.....x...x.....',
    arp: [0, 3, 1, 2],
    verse: '3 . . . . . 2 . 0 . . . _ _ _ _ 3 . . . . . 4 . 5 . . . _ _ _ _',
    chorus: '7 . . . 5 . . . 4 . 5 . 3 . . . 8 . . . 7 . . . 5 . . . . . _ _',
  }),
  // 7: Kite String
  track({
    name: 'Open Sky', bpm: 108, key: 7, scale: MAJOR, voice: 'bell',
    chordText: '0:maj7 5:add9 -3:min7 -5:sus',
    kick: 'x.....x.x.......', hat: '..x...x...x...x.', bass: 'x.....o...x...o.',
    arp: [0, 1, 3, 2, 1, 2],
    verse: '0 . 2 . 4 . . . . . 5 . 4 . . . 2 . 4 . 5 . . . . . 4 . 2 . . .',
    chorus: '7 . . 9 . . 7 . 5 . . . 4 . 5 . 7 . . 10 . . 9 . 7 . . . . . _ _',
  }),
]);

const pitch = (scale, degree) => 12 * Math.floor(degree / 5) + scale[degree % 5];

function melody(song, tokens, step) {
  if (step % 2) return null;
  const i = (step / 2) % tokens.length;
  const degree = Number(tokens[i]);
  if (!Number.isInteger(degree)) return null;
  let held = 1;
  while (held < 4 && tokens[i + held] === '.') held += 1;
  return {
    voice: 'lead', note: song.key + 24 + pitch(song.scale, degree), steps: held * 2, color: song.voice,
  };
}

const partOf = (bar) => {
  if (bar < 4) return 'opening';
  if (bar < 12) return 'verse';
  return bar < 20 ? 'chorus' : 'breather';
};

function drumsAt(song, part, bar, beat) {
  const fill = (bar === 11 || bar === 19) && beat >= 12 && beat % 2 === 0;
  if (part === 'breather') return [];
  return [
    song.kick[beat] === 'x' && { voice: 'kick', steps: 1 },
    ((part !== 'opening' && beat % 8 === 4) || fill) && { voice: 'snare', steps: 1 },
    (part !== 'opening' && song.hat[beat] === 'x') && { voice: 'hat', steps: 1 },
  ].filter(Boolean);
}

/** Everything that starts on this sixteenth note. */
export function notesAt(song, step) {
  const at = step % SONG_STEPS;
  const bar = Math.floor(at / BAR);
  const beat = at % BAR;
  const part = partOf(bar);
  const chord = song.chords[bar % song.chords.length].map((n) => n + song.key);
  const soft = part === 'opening' || part === 'breather';
  const notes = drumsAt(song, part, bar, beat);
  const add = (voice, note, steps) => notes.push({ voice, note, steps });

  if (part !== 'breather' && (song.bass[beat] === 'x' || song.bass[beat] === 'o')) {
    add('bass', chord[0] + (song.bass[beat] === 'o' ? 12 : 0), 3);
  }
  if (beat === 0) chord.forEach((n) => add('pad', n + 12, BAR));
  // Soft keys roll each chord, one note per beat.
  if (soft && beat % 4 === 0) add('keys', chord[beat / 4] + 24, 8);
  if (beat % 2 === 0 && (part === 'verse' || part === 'chorus' || bar >= 2)) {
    const high = chord[song.arp[(at / 2) % song.arp.length]] + (part === 'chorus' ? 36 : 24);
    add('arp', high > 60 ? high - 12 : high, 1);
  }

  if (part === 'verse' || part === 'chorus') {
    const note = melody(song, song[part], at - (part === 'verse' ? 4 : 12) * BAR);
    if (note) notes.push(note);
  }
  return notes;
}
