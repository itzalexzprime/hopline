// Last Ridge's song, kept exactly as players liked it. It has its own arranger and
// instruments (lanterns-synth.js) so that work on other songs cannot change it.
const BAR = 16;
export const SONG_STEPS = 24 * BAR;
export const stepSeconds = ({ bpm }) => 60 / bpm / 4;

// Four-note chords give the warm, unresolved colour.
const SHAPES = Object.freeze({
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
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
const MINOR = [0, 3, 5, 7, 10];

function track({ chordText, verse, chorus, ...rest }) {
  return Object.freeze({
    ...rest,
    chords: chords(chordText),
    verse: tune(verse),
    chorus: tune(chorus),
  });
}

export const FAR_LANTERNS = track({
  name: 'Far Lanterns', classic: true, echo: 3, space: 0.9, bar: 16, bpm: 140, key: 2, scale: MINOR, voice: 'piano',
  chordText: '0:min9 -4:maj7 3:maj7 -2:sus',
  kick: 'x...x...x...x.x.', hat: '..x...x...x.x.x.', bass: 'x.x.o.x.x.x.o.x.',
  arp: [0, 1, 2, 3, 2, 3, 1, 2],
  verse: '0 . 5 . . 4 5 . 7 . . . 5 . 4 . 3 . 5 . . 4 3 . 2 . . . _ _ _ _',
  chorus: '10 . . . 12 . 10 8 7 . . . 8 . 10 . 12 . . . 13 . 12 10 8 . . . 10 . . .',
});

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
