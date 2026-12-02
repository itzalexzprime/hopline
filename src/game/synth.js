// The instruments. Each one schedules a single note with Web Audio.
import { DRUMS } from './drums.js';
import { hertz, tone } from './voices.js';

export { createReverb, hertz, noiseBuffer, tone } from './voices.js';

/** A tone made of a few sine partials: [multiple, level, share of the length]. */
function partials(context, outputs, { at, note, length }, volume, list) {
  list.forEach(([multiple, level, share]) => tone(context, outputs, {
    freq: hertz(note) * multiple, at, length: length * share, type: 'sine', volume: volume * level, attack: 0.006,
  }));
}

/** Two slightly detuned oscillators, for a wider sound. */
function pair(context, outputs, { at, note }, settings, spread = 9) {
  [-spread, spread].forEach((detune) => tone(context, outputs, {
    ...settings, freq: hertz(note), at, detune,
  }));
}

const LEADS = {
  // Felt piano.
  piano: (c, out, n) => partials(c, out, { ...n, length: n.length + 1.2 }, 0.17,
    [[1, 1, 1], [2, 0.28, 0.55], [3, 0.09, 0.3]]),
  pluck: (c, out, n) => pair(c, out, n, {
    type: 'sawtooth', volume: 0.07, length: n.length + 0.15, cutoff: 3800, cutoffEnd: 400,
  }),
  // Struck glass: partials that are not whole multiples.
  glass: (c, out, n) => partials(c, out, { ...n, length: n.length + 1.6 }, 0.11,
    [[1, 1, 1], [2.76, 0.35, 0.4], [5.4, 0.12, 0.15]]),
  musicbox: (c, out, n) => partials(c, out, { ...n, note: n.note + 12, length: n.length + 0.7 }, 0.1,
    [[1, 1, 1], [3, 0.22, 0.25], [6.2, 0.1, 0.1]]),
  chip: (c, out, { at, note, length }) => tone(c, out, {
    freq: hertz(note), at, length: length * 0.8, type: 'square', volume: 0.065,
  }),
  // A lone ping that bends down as it fades.
  sonar: (c, out, { at, note, length }) => tone(c, out, {
    freq: hertz(note), slide: hertz(note) * 0.97, at, length: length + 1.1, type: 'sine', volume: 0.16, attack: 0.02,
  }),
  flute: (c, out, { at, note, length }) => {
    tone(c, out, {
      freq: hertz(note), at, length: length * 1.15, type: 'triangle', volume: 0.15, attack: 0.07, cutoff: 2600,
    });
    tone(c, out, {
      freq: hertz(note) * 2, at, length, type: 'sine', volume: 0.02, attack: 0.1, detune: 8,
    });
  },
};

const ARPS = {
  piano: (c, out, n) => partials(c, out, { ...n, length: 1 }, 0.07, [[1, 1, 1], [2, 0.2, 0.5]]),
  glass: (c, out, n) => partials(c, out, { ...n, length: 1.8 }, 0.045, [[1, 1, 1], [2.76, 0.3, 0.3]]),
  musicbox: (c, out, n) => partials(c, out, { ...n, length: 0.6 }, 0.05, [[1, 1, 1], [3, 0.2, 0.3]]),
  chip: (c, out, { at, note }) => tone(c, out, {
    freq: hertz(note), at, length: 0.06, type: 'square', volume: 0.028,
  }),
  marimba: (c, out, n) => partials(c, out, { ...n, length: 0.35 }, 0.09, [[1, 1, 1], [4, 0.25, 0.25]]),
};

const COMPS = {
  piano: (c, out, n) => partials(c, out, { ...n, length: 1.8 }, 0.055, [[1, 1, 1], [2, 0.2, 0.5]]),
  organ: (c, out, n) => partials(c, out, { ...n, length: n.length * 0.7 }, 0.04,
    [[1, 1, 1], [2, 0.5, 1], [3, 0.25, 1]]),
  marimba: ARPS.marimba,
  dub: (c, out, { at, note }) => tone(c, out, {
    freq: hertz(note), at, length: 0.16, type: 'sawtooth', volume: 0.05, cutoff: 1500, cutoffEnd: 300,
  }),
  // Chord notes a hair apart, like fingers across strings.
  strum: (c, out, { at, note, length }) => tone(c, out, {
    freq: hertz(note), at: at + (((note % 12) + 12) % 12) * 0.004, length: length + 0.1, type: 'triangle', volume: 0.07, cutoff: 2800,
  }),
};

const BASSES = {
  sub: (c, out, { at, note, length }) => tone(c, out, {
    freq: hertz(note), at, length: length * 2, type: 'sine', volume: 0.24, attack: 0.03,
  }),
  deep: (c, out, { at, note, length }) => tone(c, out, {
    freq: hertz(note - 12), at, length: length * 2.5, type: 'sine', volume: 0.42, attack: 0.02,
  }),
  upright: (c, out, { at, note }) => tone(c, out, {
    freq: hertz(note), at, length: 0.35, type: 'triangle', volume: 0.3, cutoff: 900, cutoffEnd: 200,
  }),
  square: (c, out, { at, note, length }) => tone(c, out, {
    freq: hertz(note), at, length: length * 0.6, type: 'square', volume: 0.07, cutoff: 1400,
  }),
};

const PADS = {
  warm: (c, out, n) => pair(c, out, n, {
    type: 'triangle', volume: 0.028, length: n.length * 1.15, attack: n.length * 0.35, cutoff: 1500,
  }, 11),
  strings: (c, out, n) => pair(c, out, n, {
    type: 'sawtooth', volume: 0.018, length: n.length * 1.1, attack: n.length * 0.2, cutoff: 2200,
  }, 14),
};

const pick = (table, note, context, outputs) => table[note.color](context, outputs, note);

/** `band` has the dry output, echo and room sends, a ducking bus and a noise buffer. */
export const INSTRUMENTS = Object.freeze({
  ...DRUMS,
  bass: (context, { dry }, note) => pick(BASSES, note, context, dry),
  pad: (context, { duck, room }, note) => pick(PADS, note, context, [duck, room]),
  keys: (context, { dry, echo, room }, note) => pick(
    COMPS, note, context, note.color === 'dub' ? [dry, echo, room] : [dry, room],
  ),
  arp: (context, { dry, echo }, note) => pick(ARPS, note, context, [dry, echo]),
  lead: (context, { dry, echo, room }, note) => pick(LEADS, note, context, [dry, echo, room]),
});
