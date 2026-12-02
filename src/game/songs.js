// Our own songs, written as data. Each level's song has its own genre, rhythm,
// instruments and structure. Notes are semitones above A2.
//
// Patterns have one character per step (a sixteenth). Drums and chord stabs: x plays.
// Bass and arpeggio: a digit picks a chord note (4 to 7 are an octave up).
// Tunes are scale degrees; "." lets a note ring and "_" is silence.
// `form` is six sections of four bars; `layers` says what plays in each.

import { FAR_LANTERNS } from './lanterns.js';

const SHAPES = Object.freeze({
  maj: [0, 4, 7, 12],
  min: [0, 3, 7, 12],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  add9: [0, 4, 7, 14],
  min9: [0, 3, 7, 14],
  dom: [0, 4, 7, 10],
  sus: [0, 5, 7, 12],
});

const chords = (text) => text.split(' ').map((word) => {
  const [root, shape] = word.split(':');
  return SHAPES[shape].map((n) => Number(root) + n);
});
const words = (text) => text.trim().split(/\s+/);

const track = ({
  chordText, verse, chorus, ...rest
}) => Object.freeze({
  swing: 0,
  grain: 2,
  ...rest,
  chords: chords(chordText),
  verse: words(verse),
  chorus: words(chorus),
});

export const TRACKS = Object.freeze([
  // 0, First Light: slow felt piano with a heartbeat.
  track({
    name: 'Dew', volume: 1.2, bpm: 96, key: 3, bar: 16, scale: [0, 2, 4, 7, 9],
    sound: {
      lead: 'piano', pad: 'warm', bass: 'sub', arp: 'piano', comp: 'piano', kit: 'heart',
    },
    echo: 6, space: 1.1,
    chordText: '0:maj7 -3:min7 5:maj7 7:sus',
    drums: { kick: 'x..x............', snare: '................', hat: '........x.......' },
    bass: '0...........2...', arp: '0.....1.....2...', comp: 'x...............',
    form: ['intro', 'verse', 'verse', 'chorus', 'chorus', 'rest'],
    layers: {
      intro: 'comp pad', verse: 'kick bass lead pad', chorus: 'kick hat bass arp lead pad', rest: 'comp pad arp',
    },
    grain: 2,
    verse: '4 . . . . . _ _ 2 . . . _ _ _ _ 3 . . . . . _ _ 1 . . . . . _ _',
    chorus: '5 . . . 7 . . . 6 . . . . . _ _ 4 . . . 5 . . . 2 . . . . . _ _',
  }),
  // 1, Switchback: a swung shuffle with finger clicks and offbeat chords.
  track({
    name: 'Paper Boats', volume: 1.4, bpm: 108, key: -2, bar: 16, scale: [0, 2, 3, 7, 9], swing: 0.34,
    sound: {
      lead: 'pluck', pad: 'none', bass: 'upright', arp: 'pluck', comp: 'organ', kit: 'snap',
    },
    echo: 3, space: 0.5,
    chordText: '0:min7 5:dom 0:min7 -2:maj7',
    drums: { kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.xxx.xxx.xxx.xx' },
    bass: '0...1...2...1...', arp: '................', comp: '..x...x...x...x.',
    form: ['intro', 'verse', 'chorus', 'verse', 'chorus', 'rest'],
    layers: {
      intro: 'bass hat', verse: 'kick snare hat bass lead', chorus: 'kick snare hat bass comp lead', rest: 'bass comp snare',
    },
    verse: '0 2 . 3 _ 3 2 . 0 . _ _ _ _ _ _ 0 2 . 3 _ 4 3 . 2 . _ _ _ _ _ _',
    chorus: '5 _ 5 4 . 3 _ 4 . . _ _ 2 3 . . 5 _ 5 7 . 5 _ 4 . . _ _ 3 2 . .',
  }),
  // 2, Thin Air: fast broken beat under slow glassy bells.
  track({
    name: 'Cold Window', bpm: 164, key: 0, bar: 16, scale: [0, 2, 3, 7, 8],
    sound: {
      lead: 'glass', pad: 'strings', bass: 'sub', arp: 'glass', comp: 'none', kit: 'break',
    },
    echo: 6, space: 1.3,
    chordText: '0:min9 0:min9 -4:maj7 -2:sus',
    drums: { kick: 'x.........x.....', snare: '....x..x.x..x...', hat: 'x.x.x.x.x.x.x.x.' },
    bass: '0.........0..2..', arp: '4.......6.......', comp: '................',
    form: ['intro', 'build', 'chorus', 'chorus', 'rest', 'chorus'],
    layers: {
      intro: 'pad arp', build: 'pad hat snare lead', chorus: 'pad kick snare hat bass lead', rest: 'pad arp bass',
    },
    grain: 4,
    verse: '4 . . 3 . . . . 2 . . . _ _ _ _',
    chorus: '7 . . . 8 . 7 . 4 . . . . . _ _',
  }),
  // 3, Pebble Run: a music box waltz.
  track({
    name: 'Tin Garden', volume: 1.6, bpm: 132, key: 5, bar: 12, scale: [0, 2, 4, 7, 9],
    sound: {
      lead: 'musicbox', pad: 'none', bass: 'upright', arp: 'musicbox', comp: 'marimba', kit: 'brush',
    },
    echo: 4, space: 0.9,
    chordText: '0:maj -5:maj -3:min 5:maj',
    drums: { kick: 'x...........', snare: '....x...x...', hat: '..x...x...x.' },
    bass: '0...........', arp: '0.1.2.3.2.1.', comp: '....x...x...',
    form: ['intro', 'verse', 'verse', 'chorus', 'verse', 'chorus'],
    layers: {
      intro: 'arp', verse: 'kick snare bass comp lead', chorus: 'kick snare hat bass arp lead',
    },
    verse: '4 . . . 2 . 3 . . . . . 2 . . . 1 . 0 . . . _ _',
    chorus: '5 . 7 . 5 . 4 . . . 2 . 3 . 5 . 3 . 2 . . . . .',
  }),
  // 4, Clockwork: an eight-bit machine, all ticks and short square notes.
  track({
    name: 'Small Machines', volume: 1.7, bpm: 124, key: -4, bar: 16, scale: [0, 2, 3, 5, 7],
    sound: {
      lead: 'chip', pad: 'none', bass: 'square', arp: 'chip', comp: 'none', kit: 'tick',
    },
    echo: 3, space: 0.15,
    chordText: '0:min 0:min -4:maj -5:maj',
    drums: { kick: 'x..x..x.x..x..x.', snare: '....x.......x..x', hat: 'xxxxxxxxxxxxxxxx' },
    bass: '0.08..0.0.08.20.', arp: '0120120120120123', comp: '................',
    form: ['intro', 'verse', 'verse', 'chorus', 'rest', 'chorus'],
    layers: {
      intro: 'hat bass', verse: 'kick snare hat bass lead', chorus: 'kick snare hat bass arp lead', rest: 'arp hat',
    },
    grain: 1,
    verse: '5 _ 5 _ 5 . 3 _ 4 _ 4 _ 2 . _ _ 5 _ 5 _ 7 . 8 _ 7 _ 5 _ 3 . _ _',
    chorus: '9 8 7 _ 9 8 7 _ 5 7 8 . 7 . _ _ 9 8 7 _ 10 9 8 _ 7 5 3 . 5 . _ _',
  }),
  // 5, Last Ridge: kept exactly as it was.
  FAR_LANTERNS,
  // 6, Undertow: very slow dub, deep bass and chords that echo away.
  track({
    name: 'Deep Water', bpm: 82, key: -5, bar: 16, scale: [0, 3, 5, 7, 10],
    sound: {
      lead: 'sonar', pad: 'warm', bass: 'deep', arp: 'none', comp: 'dub', kit: 'dub',
    },
    echo: 3, space: 1.4,
    chordText: '0:min7 0:min7 -2:min7 -4:maj7',
    drums: { kick: 'x.........x.....', snare: '........x.......', hat: '..x...x...x...x.' },
    bass: '0..0....0.2.....', arp: '................', comp: '....x.......x...',
    form: ['intro', 'verse', 'chorus', 'rest', 'verse', 'chorus'],
    layers: {
      intro: 'bass', verse: 'kick snare bass comp', chorus: 'kick snare hat bass comp pad lead', rest: 'bass pad lead',
    },
    grain: 4,
    verse: '2 . _ _ _ _ _ _ 3 . _ _ _ _ _ _',
    chorus: '4 . . _ _ _ 3 _ 2 . . . _ _ _ _',
  }),
  // 7, Kite String: bright open-air folk in a skipping three-three-two.
  track({
    name: 'Open Sky', volume: 1.25, bpm: 116, key: 7, bar: 12, scale: [0, 2, 4, 6, 9],
    sound: {
      lead: 'flute', pad: 'warm', bass: 'upright', arp: 'marimba', comp: 'strum', kit: 'clap',
    },
    echo: 5, space: 0.8,
    chordText: '0:maj 2:maj -3:min7 0:add9',
    drums: { kick: 'x.....x.....', snare: '......x.....', hat: 'x..x..x.x.x.' },
    bass: '0.....2.....', arp: '4..5..6..5..', comp: 'x..x..x.x...',
    form: ['intro', 'verse', 'chorus', 'verse', 'chorus', 'chorus'],
    layers: {
      intro: 'comp', verse: 'kick bass comp lead', chorus: 'kick snare hat bass comp arp pad lead',
    },
    verse: '0 . . 2 . . 4 . . . . . 3 . . 2 . . 1 . . . _ _',
    chorus: '5 . . . . 7 . . 8 . 7 . 5 . . . . 4 . . 3 . . .',
  }),
]);
